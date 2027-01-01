import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { summarizeWorkHours } from "@/lib/work-hours.mjs";
import { Task } from "@/models/Task";
import { TaskTimeEntry } from "@/models/TaskTimeEntry";

function weekBounds(input) {
  const date = input ? new Date(input) : new Date();
  if (Number.isNaN(date.getTime())) throw new AppError("Invalid week start.", 422);
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = start.getUTCDay();
  start.setUTCDate(start.getUTCDate() - (day === 0 ? 6 : day - 1));
  const end = new Date(start); end.setUTCDate(end.getUTCDate() + 7);
  return { start, end };
}

export async function getWeeklyWorkSummary(user, weekStart) {
  const { start, end } = weekBounds(weekStart);
  await connectDb();
  const entries = await TaskTimeEntry.find({ user, isDeleted: false, loggedAt: { $gte: start, $lt: end } }).select("task minutes loggedAt").lean();
  const entryTaskIds = entries.map((entry) => entry.task);
  const tasks = await Task.find({ user, isDeleted: false, $or: [{ status: "completed", completedAt: { $gte: start, $lt: end } }, { _id: { $in: entryTaskIds } }] })
    .select("_id title description estimatedDuration actualDuration completedAt status")
    .sort({ completedAt: -1 })
    .limit(500)
    .lean();
  return { weekStart: start, weekEnd: end, ...summarizeWorkHours(tasks, start, end, entries) };
}

export { weekBounds };
