import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import {
  isMatchingTaskPlanCalendarEvent,
  taskDayCalendarEventId
} from "@/lib/ai-agent-approval.mjs";
import { CalendarEvent } from "@/models/CalendarEvent";
import { Task } from "@/models/Task";

const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };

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
  const blockers = events
    .map((event) => ({ start: new Date(event.start), end: eventEnd(event, dayEnd) }))
    .filter((event) => event.end > event.start);
  const items = [];
  const unscheduled = [];
  let cursor = startAt;

  for (const task of tasks) {
    const durationMinutes = taskDuration(task);
    if (alreadyScheduledIds.has(String(task._id))) {
      unscheduled.push({ taskId: String(task._id), title: task.title, durationMinutes, reason: "Already scheduled on this day." });
      continue;
    }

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
    } catch (error) {
      if (error?.code !== 11000) {
        if (events.length) {
          throw new AppError("The plan was only partially saved. Review your calendar before retrying.", 503);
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
    replayed: false
  };
}
