import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { logger } from "@/lib/logger";
import { Achievement } from "@/models/Achievement";
import { ActivityLog } from "@/models/ActivityLog";
import { Analytics } from "@/models/Analytics";
import { Badge } from "@/models/Badge";
import { CalendarEvent } from "@/models/CalendarEvent";
import { Category } from "@/models/Category";
import { Goal } from "@/models/Goal";
import { GoalMilestone } from "@/models/GoalMilestone";
import { Habit } from "@/models/Habit";
import { HabitLog } from "@/models/HabitLog";
import { PersonalProject } from "@/models/PersonalProject";
import { SearchHistory } from "@/models/SearchHistory";
import { Settings } from "@/models/Settings";
import { SubTask } from "@/models/SubTask";
import { Task } from "@/models/Task";
import { User } from "@/models/User";
import { sanitizeAttachments } from "@/lib/attachment-policy.mjs";
import { nextTaskOccurrence } from "@/lib/task-recurrence.mjs";

const models = {
  achievements: Achievement,
  activity: ActivityLog,
  "activity-logs": ActivityLog,
  analytics: Analytics,
  badges: Badge,
  calendarEvents: CalendarEvent,
  calendar: CalendarEvent,
  categories: Category,
  goals: Goal,
  projects: PersonalProject,
  goalMilestones: GoalMilestone,
  habits: Habit,
  habitLogs: HabitLog,
  searchHistory: SearchHistory,
  settings: Settings,
  subtasks: SubTask,
  tasks: Task
};

const searchable = {
  tasks: { model: Task, fields: ["title", "description", "notes", "tags"] },
  habits: { model: Habit, fields: ["title", "description"] },
  goals: { model: Goal, fields: ["title", "description", "notes"] },
  projects: { model: PersonalProject, fields: ["name", "description"] },
  categories: { model: Category, fields: ["name"] },
  badges: { model: Badge, fields: ["key", "name", "description"], global: true },
  settings: { model: Settings, fields: ["timezone", "language", "theme"] },
  profile: { model: null, fields: [] },
  activity: { model: ActivityLog, fields: ["action", "message"] },
  "activity-logs": { model: ActivityLog, fields: ["action", "message"] }
};

const activityEntityTypes = {
  achievements: "achievement",
  activity: "event",
  "activity-logs": "event",
  badges: "badge",
  calendar: "event",
  calendarEvents: "event",
  categories: "category",
  goals: "goal",
  projects: "project",
  goalMilestones: "milestone",
  habits: "habit",
  habitLogs: "habit_log",
  settings: "settings",
  subtasks: "subtask",
  tasks: "task"
};

function activityEntityType(resource) {
  return activityEntityTypes[resource] || "event";
}

async function workspaceContext(user) {
  const account = await User.findById(user).select("defaultWorkspace").lean();
  return account?.defaultWorkspace ? String(account.defaultWorkspace) : null;
}

function ownedQuery(user, workspace) {
  return workspace
    ? { user, $or: [{ workspace }, { workspace: null }, { workspace: { $exists: false } }] }
    : { user };
}

function getParam(searchParams, key, fallback = undefined) {
  if (searchParams?.get) return searchParams.get(key) ?? fallback;
  return searchParams?.[key] ?? fallback;
}

function parsePagination(searchParams) {
  const page = Math.max(Number(getParam(searchParams, "page", 1)), 1);
  const limit = Math.min(Math.max(Number(getParam(searchParams, "limit", 20)), 1), 100);
  return { page, limit, skip: (page - 1) * limit };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function dateRangeFor(filter) {
  const now = new Date();
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  if (filter === "tomorrow") {
    start.setDate(start.getDate() + 1);
    end.setDate(end.getDate() + 1);
  }
  if (filter === "week") end.setDate(start.getDate() + 7);
  if (filter === "month") end.setMonth(start.getMonth() + 1);

  return { $gte: start, $lt: end };
}

export function getModel(resource) {
  const model = models[resource];
  if (!model) throw new AppError("Unknown productivity resource.", 404);
  return model;
}

function normalizeResourcePayload(resource, data, user) {
  const payload = resource === "badges" ? { ...data } : { ...data, user };
  if (resource === "tasks" && payload.attachments !== undefined) payload.attachments = sanitizeAttachments(payload.attachments);
  if (resource === "tasks" && payload.status === "completed" && !payload.completedAt) payload.completedAt = new Date();
  if (resource === "goals" && payload.progress >= 100) {
    payload.progress = 100;
    payload.status = "completed";
    payload.completedAt = payload.completedAt || new Date();
  }
  return payload;
}

async function validateTaskLinks(user, data) {
  const checks = [];
  if (data.project) checks.push([PersonalProject.exists({ _id: data.project, user, isDeleted: false }), "Project"]);
  if (data.goal) checks.push([Goal.exists({ _id: data.goal, user, isDeleted: false }), "Goal"]);
  if (data.goalMilestone) checks.push([GoalMilestone.findOne({ _id: data.goalMilestone, user, isDeleted: false }).select("_id goal").lean(), "Goal milestone"]);
  if (data.parentTask) checks.push([Task.exists({ _id: data.parentTask, user, isDeleted: false }), "Parent task"]);
  const results = await Promise.all(checks.map(([query]) => query));
  for (let index = 0; index < results.length; index += 1) {
    if (!results[index]) throw new AppError(`${checks[index][1]} not found or is not owned by the current user.`, 404);
  }
  if (data.goalMilestone && data.goal && String(results.find((_, index) => checks[index][1] === "Goal milestone")?.goal) !== String(data.goal)) {
    throw new AppError("Goal milestone must belong to the selected goal.", 422);
  }
}

async function syncGoalProgress(user, goalId) {
  if (!goalId) return;
  const [goal, total, completed] = await Promise.all([
    Goal.findOne({ _id: goalId, user, isDeleted: false }).select("_id status").lean(),
    Task.countDocuments({ user, goal: goalId, isDeleted: false }),
    Task.countDocuments({ user, goal: goalId, isDeleted: false, status: "completed" })
  ]);
  if (!goal || !total) return;
  const progress = Math.round((completed / total) * 100);
  await Goal.updateOne({ _id: goalId, user, isDeleted: false }, {
    $set: { progress, ...(progress === 100 ? { status: "completed", completedAt: new Date() } : goal.status === "completed" ? { status: "active", completedAt: null } : {}) }
  });
}

function normalizeResourceUpdate(resource, data) {
  const payload = { ...data };
  if (resource === "tasks" && payload.attachments !== undefined) payload.attachments = sanitizeAttachments(payload.attachments);
  if (resource === "tasks") {
    if (payload.status === "completed") {
      payload.completionPercentage = payload.completionPercentage ?? 100;
      payload.completedAt = payload.completedAt || new Date();
    }
    if (payload.status && payload.status !== "completed") payload.completedAt = null;
  }
  if (resource === "goals") {
    if (payload.progress >= 100 || payload.status === "completed") {
      payload.progress = payload.progress === undefined ? 100 : Math.min(100, payload.progress);
      payload.status = "completed";
      payload.completedAt = payload.completedAt || new Date();
    }
    if (payload.status && payload.status !== "completed") payload.completedAt = null;
  }
  return payload;
}

function translateModelError(error, resource) {
  if (error instanceof AppError) return error;
  if (error?.name === "ValidationError") {
    const details = Object.values(error.errors || {}).map((item) => item.message);
    return new AppError(`Invalid ${resource} details.`, 422, details);
  }
  if (error?.name === "CastError") return new AppError(`Invalid ${resource} identifier.`, 400);
  if (error?.code === 11000) return new AppError(`${resource} already exists.`, 409, error.keyValue);
  return error;
}

export async function logActivity(user, action, entityType, entityId, message = "", metadata = {}) {
  try {
    await ActivityLog.create({ user, action, entityType, entityId, message, metadata });
  } catch (error) {
    logger.warn("Activity log write failed.", { action, entityType, message: error.message });
  }
}

export function buildTaskQuery(user, searchParams) {
  const query = { user, isDeleted: false };
  const status = getParam(searchParams, "status");
  const priority = getParam(searchParams, "priority");
  const category = getParam(searchParams, "category");
  const tag = getParam(searchParams, "tag");
  const view = getParam(searchParams, "view");
  const q = getParam(searchParams, "q") || getParam(searchParams, "search");

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (category) query.category = category;
  if (tag) query.tags = tag.toLowerCase();
  if (getParam(searchParams, "completed") === "true") query.status = "completed";
  if (getParam(searchParams, "pending") === "true") query.status = { $ne: "completed" };
  if (getParam(searchParams, "archived") === "true") query.status = "archived";
  if (getParam(searchParams, "favorites") === "true") query.favorited = true;
  if (getParam(searchParams, "pinned") === "true") query.pinned = true;
  if (view === "upcoming") query.deadline = { $gte: new Date() };
  if (view === "overdue") query.deadline = { $lt: new Date() };
  if (["today", "tomorrow", "week", "month"].includes(view)) query.deadline = dateRangeFor(view);
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    query.$or = [{ title: regex }, { description: regex }, { notes: regex }, { tags: regex }];
  }

  return query;
}

export async function listTasks(user, searchParams) {
  await connectDb();
  const workspace = await workspaceContext(user);
  const { page, limit, skip } = parsePagination(searchParams);
  const baseQuery = buildTaskQuery(user, searchParams);
  const query = workspace ? { ...baseQuery, $and: [...(baseQuery.$and || []), { $or: [{ workspace }, { workspace: null }, { workspace: { $exists: false } }] }] } : baseQuery;
  const sort = buildSort(searchParams, { pinned: -1, deadline: 1, createdAt: -1 });
  const [items, total] = await Promise.all([
    Task.find(query).sort(sort).skip(skip).limit(limit).lean(),
    Task.countDocuments(query)
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

function buildSort(searchParams, fallback = { createdAt: -1 }) {
  const requested = getParam(searchParams, "sort");
  const order = getParam(searchParams, "order", "desc") === "asc" ? 1 : -1;
  const allowed = ["createdAt", "updatedAt", "deadline", "priority", "status", "title", "progress", "occurredAt", "earnedAt"];
  return requested && allowed.includes(requested) ? { [requested]: order } : fallback;
}

function buildGenericQuery(resource, user, searchParams) {
  const query = resource === "badges" ? { isDeleted: false } : { user, isDeleted: false };
  const status = getParam(searchParams, "status");
  const q = getParam(searchParams, "q") || getParam(searchParams, "search");
  if (status) query.status = status;
  if (resource === "badges" && getParam(searchParams, "active")) query.active = getParam(searchParams, "active") === "true";
  if (q) {
    const regex = new RegExp(escapeRegex(q), "i");
    const fields = searchable[resource]?.fields || ["title", "name", "description", "message"];
    query.$or = fields.map((field) => ({ [field]: regex }));
  }
  return query;
}

export async function createTask(user, data) {
  await connectDb();
  try {
    await validateTaskLinks(user, data);
    const task = await Task.create({ ...normalizeResourcePayload("tasks", data, user), workspace: await workspaceContext(user) });
    await syncGoalProgress(user, task.goal);
    await logActivity(user, "task.created", "task", task._id, `Created task ${task.title}`);
    return task;
  } catch (error) {
    throw translateModelError(error, "tasks");
  }
}

export async function updateTask(user, taskId, data) {
  await connectDb();
  const workspace = await workspaceContext(user);
  await validateTaskLinks(user, data);
  const previous = await Task.findOne({ _id: taskId, ...ownedQuery(user, workspace), isDeleted: false }).select("goal").lean();
  const task = await Task.findOneAndUpdate({ _id: taskId, ...ownedQuery(user, workspace), isDeleted: false }, normalizeResourceUpdate("tasks", data), { new: true, runValidators: true });
  if (!task) throw new AppError("Task not found.", 404);
  await syncGoalProgress(user, previous?.goal);
  await syncGoalProgress(user, task.goal);
  await logActivity(user, "task.updated", "task", task._id, `Updated task ${task.title}`);
  return task;
}

export async function taskAction(user, taskId, action) {
  await connectDb();
  const updates = {
    archive: { status: "archived", archivedAt: new Date() },
    restore: { status: "todo", archivedAt: null, isDeleted: false, deletedAt: null },
    complete: { status: "completed", completionPercentage: 100, completedAt: new Date() },
    undoCompletion: { status: "todo", completionPercentage: 0, completedAt: null },
    pin: { pinned: true },
    unpin: { pinned: false },
    favorite: { favorited: true },
    unfavorite: { favorited: false },
    delete: { isDeleted: true, deletedAt: new Date() }
  };

  if (action === "duplicate") {
    const source = await Task.findOne({ _id: taskId, user, isDeleted: false }).lean();
    if (!source) throw new AppError("Task not found.", 404);
    const { _id, createdAt, updatedAt, ...copy } = source;
    const task = await Task.create({ ...copy, title: `${source.title} copy`, status: "todo", completedAt: null, duplicatedFrom: _id });
    await logActivity(user, "task.duplicated", "task", task._id, `Duplicated task ${source.title}`);
    return task;
  }

  if (!updates[action]) throw new AppError("Unknown task action.", 400);
  const task = await Task.findOneAndUpdate({ _id: taskId, user }, updates[action], { new: true, runValidators: true });
  if (!task) throw new AppError("Task not found.", 404);
  if (action === "complete" && task.recurringRule?.enabled) {
    const nextDeadline = nextTaskOccurrence(task.recurringRule, task.deadline || new Date(), new Date());
    if (nextDeadline) {
      const seriesId = task.recurrenceSeriesId || task._id;
      const existing = await Task.findOne({ user, recurrenceSeriesId: seriesId, occurrenceAt: nextDeadline, isDeleted: false });
      if (!existing) {
        const nextReminder = task.reminderTime && task.deadline
          ? new Date(nextDeadline.getTime() + (new Date(task.reminderTime).getTime() - new Date(task.deadline).getTime()))
          : null;
        await Task.create({
          user, workspace: task.workspace || null, title: task.title, description: task.description,
          priority: task.priority, category: task.category, project: task.project || null, goal: task.goal || null, goalMilestone: task.goalMilestone || null, parentTask: task.parentTask || null, deadline: nextDeadline, reminderTime: nextReminder,
          estimatedDuration: task.estimatedDuration, tags: task.tags, color: task.color, notes: task.notes,
          attachments: task.attachments, evidence: task.evidence, recurringRule: task.recurringRule, recurrenceSeriesId: seriesId,
          occurrenceAt: nextDeadline, status: "todo", completionPercentage: 0, completedAt: null
        });
      }
    }
  }
  await logActivity(user, `task.${action}`, "task", task._id, `Task ${action}`);
  return task;
}

export async function listResource(resource, user, searchParams) {
  if (resource === "tasks") return listTasks(user, searchParams);
  await connectDb();
  const workspace = await workspaceContext(user);
  const Model = getModel(resource);
  const { page, limit, skip } = parsePagination(searchParams);
  const baseQuery = buildGenericQuery(resource, user, searchParams);
  const query = resource === "badges" || !workspace ? baseQuery : { ...baseQuery, $and: [...(baseQuery.$and || []), { $or: [{ workspace }, { workspace: null }, { workspace: { $exists: false } }] }] };
  const sort = buildSort(searchParams);
  const [items, total] = await Promise.all([
    Model.find(query).sort(sort).skip(skip).limit(limit).lean(),
    Model.countDocuments(query)
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
}

export async function createResource(resource, user, data) {
  await connectDb();
  try {
    const Model = getModel(resource);
    if (resource === "tasks") await validateTaskLinks(user, data);
    const item = await Model.create({ ...normalizeResourcePayload(resource, data, user), ...(resource !== "badges" ? { workspace: await workspaceContext(user) } : {}) });
    if (resource === "tasks") await syncGoalProgress(user, item.goal);
    await logActivity(user, `${resource}.created`, activityEntityType(resource), item._id, `Created ${resource}`);
    return item;
  } catch (error) {
    throw translateModelError(error, resource);
  }
}

export async function updateResource(resource, user, id, data) {
  await connectDb();
  try {
    const Model = getModel(resource);
    const identity = resource === "badges" ? { _id: id, isDeleted: false } : { _id: id, ...ownedQuery(user, await workspaceContext(user)), isDeleted: false };
    const previous = resource === "tasks" ? await Model.findOne(identity).select("goal").lean() : null;
    if (resource === "tasks") await validateTaskLinks(user, data);
    const item = await Model.findOneAndUpdate(identity, normalizeResourceUpdate(resource, data), { new: true, runValidators: true });
    if (!item) throw new AppError("Resource not found.", 404);
    if (resource === "tasks") {
      await syncGoalProgress(user, previous?.goal);
      await syncGoalProgress(user, item.goal);
    }
    await logActivity(user, `${resource}.updated`, activityEntityType(resource), item._id, `Updated ${resource}`);
    return item;
  } catch (error) {
    throw translateModelError(error, resource);
  }
}

export async function deleteResource(resource, user, id) {
  await connectDb();
  try {
    const Model = getModel(resource);
    const identity = resource === "badges" ? { _id: id, isDeleted: false } : { _id: id, ...ownedQuery(user, await workspaceContext(user)), isDeleted: false };
    const previous = resource === "tasks" ? await Model.findOne(identity).select("goal").lean() : null;
    const item = await Model.findOneAndUpdate(identity, { isDeleted: true, deletedAt: new Date() }, { new: true });
    if (!item) throw new AppError("Resource not found.", 404);
    if (resource === "tasks") await syncGoalProgress(user, previous?.goal);
    await logActivity(user, `${resource}.deleted`, activityEntityType(resource), item._id, `Deleted ${resource}`);
    return item;
  } catch (error) {
    throw translateModelError(error, resource);
  }
}

export async function completeHabit(user, habitId, status = "completed", value = 1, date = new Date()) {
  await connectDb();
  const habit = await Habit.findOne({ _id: habitId, user, isDeleted: false });
  if (!habit) throw new AppError("Habit not found.", 404);
  const log = await HabitLog.findOneAndUpdate(
    { user, habit: habitId, date, isDeleted: false },
    { user, habit: habitId, date, status, value },
    { upsert: true, new: true, runValidators: true }
  );
  await logActivity(user, `habit.${status}`, "habit", habitId, `Habit ${status}`);
  return log;
}

export async function universalSearch(user, query, scopes = Object.keys(searchable), limit = 8) {
  await connectDb();
  const regex = new RegExp(escapeRegex(query), "i");
  const selected = scopes.filter((scope) => searchable[scope]);
  const results = {};

  await Promise.all(
    selected.map(async (scope) => {
      const { model, fields } = searchable[scope];
      if (!model) {
        results[scope] = [];
        return;
      }
      const owner = searchable[scope].global ? {} : { user };
      results[scope] = await model
        .find({ ...owner, isDeleted: false, $or: fields.map((field) => ({ [field]: regex })) })
        .limit(limit)
        .lean();
    })
  );

  const resultCount = Object.values(results).reduce((sum, items) => sum + items.length, 0);
  await SearchHistory.create({ user, query, scopes: selected, resultCount });
  return { query, scopes: selected, resultCount, results };
}
