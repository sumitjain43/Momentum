import mongoose from "mongoose";

import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { Task } from "@/models/Task";
import { TaskTimeEntry } from "@/models/TaskTimeEntry";

let taskTimeIndexesPromise;

function validId(value, label) {
  if (!mongoose.Types.ObjectId.isValid(value)) throw new AppError(`${label} not found.`, 404);
}

async function adjustTaskActualDuration(taskId, user, delta) {
  const expression = delta >= 0
    ? { $min: [10080, { $add: [{ $ifNull: ["$actualDuration", 0] }, delta] }] }
    : { $max: [0, { $subtract: [{ $ifNull: ["$actualDuration", 0] }, Math.abs(delta)] }] };
  await Task.updateOne(
    { _id: taskId, user, isDeleted: false },
    [{ $set: { actualDuration: expression } }]
  );
}

async function ownedTask(user, taskId) {
  validId(taskId, "Task");
  await connectDb();
  if (!taskTimeIndexesPromise) {
    taskTimeIndexesPromise = TaskTimeEntry.createIndexes().catch((error) => {
      taskTimeIndexesPromise = null;
      throw error;
    });
  }
  await taskTimeIndexesPromise;
  const task = await Task.findOne({ _id: taskId, user, isDeleted: false });
  if (!task) throw new AppError("Task not found.", 404);
  return task;
}

export async function listTaskTimeEntries(user, taskId) {
  await ownedTask(user, taskId);
  return TaskTimeEntry.find({ user, task: taskId, isDeleted: false }).sort({ loggedAt: -1, createdAt: -1 }).lean();
}

export async function logTaskTime(user, taskId, input) {
  const task = await ownedTask(user, taskId);
  const minutes = Math.round(Number(input?.minutes));
  if (!Number.isFinite(minutes) || minutes < 1 || minutes > 1440) throw new AppError("Time entry must be between 1 and 1440 minutes.", 422);
  const loggedAt = input?.loggedAt ? new Date(input.loggedAt) : new Date();
  if (Number.isNaN(loggedAt.getTime())) throw new AppError("Invalid time entry date.", 422);
  const idempotencyKey = input?.idempotencyKey ? String(input.idempotencyKey).trim() : null;
  if (idempotencyKey) {
    const existing = await TaskTimeEntry.findOne({ user, idempotencyKey }).lean();
    if (existing?.isDeleted) throw new AppError("This idempotency key was already used for a deleted time entry.", 409);
    if (existing) return { entry: existing, replayed: true };
  }
  try {
    const entry = await TaskTimeEntry.create({
      user,
      workspace: task.workspace || null,
      task: task._id,
      minutes,
      loggedAt,
      startedAt: input?.startedAt ? new Date(input.startedAt) : null,
      endedAt: input?.endedAt ? new Date(input.endedAt) : null,
      note: String(input?.note || "").trim(),
      source: input?.source || "manual",
      idempotencyKey
    });
    await adjustTaskActualDuration(task._id, user, minutes);
    return { entry, replayed: false };
  } catch (error) {
    if (error?.code === 11000 && idempotencyKey) {
      const existing = await TaskTimeEntry.findOne({ user, idempotencyKey }).lean();
      if (existing?.isDeleted) throw new AppError("This idempotency key was already used for a deleted time entry.", 409);
      return { entry: existing, replayed: true };
    }
    throw error;
  }
}

export async function deleteTaskTimeEntry(user, taskId, entryId) {
  const task = await ownedTask(user, taskId);
  validId(entryId, "Time entry");
  const entry = await TaskTimeEntry.findOneAndUpdate({ _id: entryId, user, task: task._id, isDeleted: false }, { $set: { isDeleted: true, deletedAt: new Date() } }, { new: true }).lean();
  if (!entry) throw new AppError("Time entry not found.", 404);
  await adjustTaskActualDuration(task._id, user, -entry.minutes);
  return entry;
}
