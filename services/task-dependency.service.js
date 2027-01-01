import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { Task } from "@/models/Task";
import { TaskDependency } from "@/models/TaskDependency";
import { dependencyCreatesCycle } from "@/lib/task-dependencies.mjs";

function validId(id, label) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`${label} not found.`, 404); }
export async function listDependencies(user, taskId) { validId(taskId, "Task"); await connectDb(); return TaskDependency.find({ user, $or: [{ predecessor: taskId }, { successor: taskId }] }).lean(); }
export async function createDependency(user, input) {
  validId(input?.predecessor, "Predecessor task"); validId(input?.successor, "Successor task"); if (String(input.predecessor) === String(input.successor)) throw new AppError("A task cannot depend on itself.", 422); await connectDb();
  const tasks = await Task.find({ _id: { $in: [input.predecessor, input.successor] }, user, isDeleted: false }).select("_id workspace").lean(); if (tasks.length !== 2) throw new AppError("Both tasks must belong to the current user.", 404); if (String(tasks[0].workspace || "") !== String(tasks[1].workspace || "")) throw new AppError("Tasks must belong to the same workspace.", 422);
  const edges = await TaskDependency.find({ user, kind: "blocks" }).select("predecessor successor").lean(); if (dependencyCreatesCycle(edges, input.predecessor, input.successor)) throw new AppError("Blocking dependencies must remain acyclic.", 422);
  try { return await TaskDependency.create({ user, workspace: tasks[0].workspace || null, predecessor: input.predecessor, successor: input.successor, kind: input.kind || "blocks" }); } catch (error) { if (error.code === 11000) throw new AppError("This dependency already exists.", 409); throw error; }
}
export async function deleteDependency(user, id) { validId(id, "Dependency"); await connectDb(); const item = await TaskDependency.findOneAndDelete({ _id: id, user }); if (!item) throw new AppError("Dependency not found.", 404); return item; }
