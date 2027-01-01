import mongoose from "mongoose";
import crypto from "node:crypto";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import {
  isMatchingTaskPlanCalendarEvent,
  taskDayCalendarEventId
} from "@/lib/ai-agent-approval.mjs";
import { CalendarEvent } from "@/models/CalendarEvent";
import { Task } from "@/models/Task";
import { TaskDependency } from "@/models/TaskDependency";
import { CalendarPlanProposal } from "@/models/CalendarPlanProposal";
import { orderTasksByDependencies } from "@/lib/task-dependencies.mjs";
import { recordAuditEvent } from "@/services/audit-event.service";

const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
let calendarProposalIndexesPromise;

function validId(id, label) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`${label} not found.`, 404); }
function ensureCalendarProposalIndexes() {
  calendarProposalIndexesPromise ||= CalendarPlanProposal.createIndexes().catch((error) => { calendarProposalIndexesPromise = null; throw error; });
  return calendarProposalIndexesPromise;
}
async function auditProposal(item, action, metadata = {}) {
  try { await recordAuditEvent({ actor: item.user, action, entityType: "calendar_plan_proposal", entityId: item._id, metadata }); } catch { /* audit is best effort after the state transition */ }
}

function taskDuration(task) {
  const estimate = Number(task.estimatedDuration) || 30;
  return Math.max(15, Math.ceil(estimate / 15) * 15);
}

function compareTasks(left, right) {
  const priorityDifference = (priorityOrder[left.priority] ?? 2) - (priorityOrder[right.priority] ?? 2);
  if (priorityDifference) return priorityDifference;

  const leftDeadline = left.deadline ? new Date(left.deadline).getTime() : Number.POSITIVE_INFINITY;
  const rightDeadline = right.deadline ? new Date(right.deadline).getTime() : Number.POSITIVE_INFINITY;
  if (leftDeadline !== rightDeadline) return leftDeadline - rightDeadline;
  return new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime();
}

function eventEnd(event, dayEnd) {
  if (event.end) return new Date(event.end);
  if (event.allDay) return dayEnd;
  return new Date(new Date(event.start).getTime() + 60 * 60_000);
}

export async function createTaskPlan(user, input) {
  await connectDb();

  const dayStart = new Date(input.dayStart);
  const dayEnd = new Date(input.dayEnd);
  const startAt = new Date(input.startAt);
  const windowEnd = new Date(startAt.getTime() + input.windowMinutes * 60_000);
  const taskQuery = {
    user,
    isDeleted: false,
    status: { $in: ["todo", "in_progress"] }
  };
  if (input.taskIds) taskQuery._id = { $in: input.taskIds };

  const calendarQuery = {
    user,
    isDeleted: false,
    start: { $lt: dayEnd },
    $or: [{ end: { $gt: dayStart } }, { end: null, start: { $gte: dayStart } }]
  };
  if (input.ignoreEventIds?.length) calendarQuery._id = { $nin: input.ignoreEventIds };

  const [tasks, events] = await Promise.all([
    Task.find(taskQuery)
      .select("_id title priority deadline estimatedDuration color createdAt")
      .sort({ createdAt: 1 })
      .limit(input.taskIds ? 50 : 500)
      .lean(),
    CalendarEvent.find(calendarQuery)
      .select("_id title start end allDay sourceType sourceId")
      .sort({ start: 1 })
      .lean()
  ]);

  if (input.taskIds && tasks.length !== input.taskIds.length) {
    throw new AppError("One or more selected tasks are no longer available.", 409);
  }

  tasks.sort(compareTasks);
  const alreadyScheduledIds = new Set(
    events.filter((event) => event.sourceType === "task" && event.sourceId).map((event) => String(event.sourceId))
  );
  const dependencies = await TaskDependency.find({ user, successor: { $in: tasks.map((task) => task._id) }, kind: "blocks" })
    .select("predecessor successor")
    .lean();
  const dependencyPlan = orderTasksByDependencies(tasks, dependencies, alreadyScheduledIds);
  const blockers = events
    .map((event) => ({ start: new Date(event.start), end: eventEnd(event, dayEnd) }))
    .filter((event) => event.end > event.start);
  const items = [];
  const unscheduled = [];
  let cursor = startAt;

  for (const task of tasks.filter((item) => alreadyScheduledIds.has(String(item._id)))) {
    const durationMinutes = taskDuration(task);
    unscheduled.push({ taskId: String(task._id), title: task.title, durationMinutes, reason: "Already scheduled on this day." });
  }
  for (const task of dependencyPlan.blocked) {
    const durationMinutes = taskDuration(task);
    unscheduled.push({ taskId: String(task._id), title: task.title, durationMinutes, reason: "A blocking task is not schedulable in this plan." });
  }
  for (const task of dependencyPlan.ordered) {
    const durationMinutes = taskDuration(task);

    let candidate = new Date(cursor);
    let scheduled = false;
    while (candidate.getTime() + durationMinutes * 60_000 <= windowEnd.getTime()) {
      const candidateEnd = new Date(candidate.getTime() + durationMinutes * 60_000);
      const conflict = blockers.find((event) => event.start < candidateEnd && event.end > candidate);
      if (!conflict) {
        const item = {
          taskId: String(task._id),
          title: task.title,
          priority: task.priority,
          durationMinutes,
          start: candidate,
          end: candidateEnd,
          color: task.color || "#0f766e"
        };
        items.push(item);
        blockers.push({ start: candidate, end: candidateEnd });
        cursor = candidateEnd;
        scheduled = true;
        break;
      }
      candidate = new Date(Math.max(candidate.getTime(), conflict.end.getTime()));
    }

    if (!scheduled) {
      unscheduled.push({ taskId: String(task._id), title: task.title, durationMinutes, reason: "Does not fit in the remaining time." });
    }
  }

  return {
    items,
    unscheduled,
    window: { start: startAt, end: windowEnd },
    availableTaskCount: tasks.length
  };
}

export async function createTaskPlanDraft(user, input) {
  await connectDb();
  await ensureCalendarProposalIndexes();
  const idempotencyKey = String(input.idempotencyKey || `planner:${crypto.createHash("sha256").update(JSON.stringify({ dayStart: input.dayStart, dayEnd: input.dayEnd, startAt: input.startAt, windowMinutes: input.windowMinutes, taskIds: input.taskIds || [] })).digest("hex")}`);
  const existing = await CalendarPlanProposal.findOne({ user, idempotencyKey }).lean();
  if (existing) return { ...existing.inputSnapshot, items: existing.items, unscheduled: existing.unscheduled, availableTaskCount: existing.inputSnapshot.availableTaskCount, proposalId: String(existing._id), proposalStatus: existing.status, expiresAt: existing.expiresAt };
  const plan = await createTaskPlan(user, input);
  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
  try {
    const proposal = await CalendarPlanProposal.create({ user, idempotencyKey, inputSnapshot: { dayStart: input.dayStart, dayEnd: input.dayEnd, startAt: input.startAt, windowMinutes: input.windowMinutes, taskIds: input.taskIds || null, availableTaskCount: plan.availableTaskCount }, items: plan.items, unscheduled: plan.unscheduled, expiresAt });
    await auditProposal(proposal, "ai.calendar_plan.drafted", { itemCount: plan.items.length });
    return { ...plan, proposalId: String(proposal._id), proposalStatus: proposal.status, expiresAt };
  } catch (error) {
    if (error.code === 11000) {
      const proposal = await CalendarPlanProposal.findOne({ user, idempotencyKey }).lean();
      return { ...proposal.inputSnapshot, items: proposal.items, unscheduled: proposal.unscheduled, proposalId: String(proposal._id), proposalStatus: proposal.status, expiresAt: proposal.expiresAt };
    }
    throw error;
  }
}

export async function approveTaskPlan(user, input) {
  await connectDb();
  const taskIds = input.expectedItems.map((item) => item.taskId);
  const eventIds = new Map(
    input.expectedItems.map((item) => [
      item.taskId,
      taskDayCalendarEventId(user, item.taskId, input.dayStart)
    ])
  );
  const existingEvents = await CalendarEvent.find({ _id: { $in: [...eventIds.values()] } })
    .select("_id user title start end sourceType sourceId isDeleted")
    .lean();
  const existingById = new Map(existingEvents.map((event) => [String(event._id), event]));
  const expectedItems = new Map(input.expectedItems.map((item) => [item.taskId, item]));

  for (const [taskId, eventId] of eventIds) {
    const event = existingById.get(eventId);
    if (!event) continue;

    const expected = expectedItems.get(taskId);
    if (!isMatchingTaskPlanCalendarEvent(event, {
      userId: user,
      taskId,
      title: expected.title,
      start: expected.start,
      end: expected.end
    })) {
      throw new AppError("An approved calendar entry already exists for one of these tasks. Review the current calendar before approving again.", 409);
    }
  }

  if (existingEvents.length === input.expectedItems.length) {
    return {
      created: input.expectedItems.map((item) => {
        const event = existingById.get(eventIds.get(item.taskId));
        return { id: String(event._id), title: event.title, start: event.start, end: event.end };
      }),
      unscheduled: [],
      replayed: true
    };
  }

  const plan = await createTaskPlan(user, {
    ...input,
    taskIds,
    ignoreEventIds: existingEvents.map((event) => event._id)
  });
  const unchanged = plan.items.length === expectedItems.size && plan.items.every((item) => {
    const expected = expectedItems.get(item.taskId);
    return expected &&
      expected.title === item.title &&
      new Date(expected.start).getTime() === item.start.getTime() &&
      new Date(expected.end).getTime() === item.end.getTime();
  });
  if (!unchanged) throw new AppError("Tasks or calendar availability changed. Create and review a new draft before approving.", 409);

  const events = [];
  const createdFreshIds = [];
  for (const item of plan.items) {
    const eventId = eventIds.get(item.taskId);
    const eventData = {
      _id: eventId,
      user,
      title: item.title,
      description: "Scheduled from an approved Momentum planning-agent proposal.",
      start: item.start,
      end: item.end,
      color: item.color,
      sourceType: "task",
      sourceId: item.taskId
    };

    try {
      const [event] = await CalendarEvent.create([eventData]);
      events.push(event);
      createdFreshIds.push(String(event._id));
    } catch (error) {
      if (error?.code !== 11000) {
        if (events.length) {
          throw new AppError("The plan was only partially saved. Review your calendar before retrying.", 503, { createdIds: createdFreshIds });
        }
        throw error;
      }

      const existingEvent = await CalendarEvent.findById(eventId).lean();
      if (!isMatchingTaskPlanCalendarEvent(existingEvent, {
        userId: user,
        taskId: item.taskId,
        title: item.title,
        start: item.start,
        end: item.end
      })) {
        throw new AppError("Tasks or calendar availability changed. Create and review a new draft before approving.", 409);
      }
      events.push(existingEvent);
    }
  }

  return {
    created: events.map((event) => ({ id: String(event._id), title: event.title, start: event.start, end: event.end })),
    unscheduled: plan.unscheduled,
    createdFreshIds,
    replayed: false
  };
}

export async function approveTaskPlanProposal(user, input) {
  validId(input.proposalId, "Calendar plan proposal");
  await connectDb();
  await ensureCalendarProposalIndexes();
  const loaded = await CalendarPlanProposal.findOne({ _id: input.proposalId, user });
  if (!loaded) throw new AppError("Calendar plan proposal not found.", 404);
  if (loaded.status === "executed") return { ...loaded.result, proposalId: String(loaded._id), replayed: true };
  if (loaded.status === "executing") throw new AppError("Calendar plan approval is already in progress.", 409);
  if (loaded.status !== "draft") throw new AppError("This calendar plan is no longer actionable.", 409);
  if (new Date(loaded.expiresAt) <= new Date()) {
    await CalendarPlanProposal.updateOne({ _id: loaded._id, user, status: "draft" }, { $set: { status: "expired", executionOutcome: "failed" } });
    throw new AppError("Calendar plan proposal expired.", 409);
  }
  const claimed = await CalendarPlanProposal.findOneAndUpdate(
    { _id: loaded._id, user, status: "draft", expiresAt: { $gt: new Date() } },
    { $set: { status: "executing", approvedAt: new Date() }, $inc: { executionAttempt: 1 } },
    { new: true }
  );
  if (!claimed) throw new AppError("Calendar plan was claimed by another approval.", 409);
  const approvalInput = { dayStart: input.dayStart, dayEnd: input.dayEnd, startAt: input.startAt, windowMinutes: input.windowMinutes, expectedItems: input.expectedItems };
  try {
    const result = await approveTaskPlan(user, approvalInput);
    for (const created of result.created) {
      const event = await CalendarEvent.findOne({ _id: created.id, user, isDeleted: false }).lean();
      const expectedTask = input.expectedItems.find((item) => taskDayCalendarEventId(user, item.taskId, input.dayStart) === created.id);
      if (!event || !expectedTask || !isMatchingTaskPlanCalendarEvent(event, { userId: user, taskId: expectedTask.taskId, title: expectedTask.title, start: expectedTask.start, end: expectedTask.end })) throw new AppError("Calendar end state could not be verified.", 503);
    }
    claimed.status = "executed";
    claimed.executionOutcome = "verified";
    claimed.executedAt = new Date();
    claimed.result = result;
    claimed.verification = { checkedAt: new Date(), eventCount: result.created.length, replayed: Boolean(result.replayed) };
    await claimed.save();
    await auditProposal(claimed, "ai.calendar_plan.executed", { outcome: "verified", attempt: claimed.executionAttempt });
    return { ...result, proposalId: String(claimed._id), replayed: false };
  } catch (error) {
    const createdIds = Array.isArray(error.details?.createdIds) ? error.details.createdIds : [];
    let compensation = null;
    if (createdIds.length) {
      const deleted = await CalendarEvent.updateMany({ _id: { $in: createdIds }, user, isDeleted: false }, { $set: { isDeleted: true, deletedAt: new Date() } });
      compensation = { attempted: true, applied: deleted.modifiedCount === createdIds.length, createdIds };
    }
    claimed.status = "failed";
    claimed.executionOutcome = createdIds.length ? "partial" : "failed";
    claimed.error = String(error.message || error).slice(0, 2000);
    claimed.compensation = compensation;
    await claimed.save();
    await auditProposal(claimed, "ai.calendar_plan.failed", { outcome: claimed.executionOutcome });
    throw error;
  }
}
