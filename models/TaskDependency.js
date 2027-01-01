import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";
const TaskDependencySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null, index: true },
  predecessor: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true, index: true },
  successor: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true, index: true },
  kind: { type: String, enum: ["blocks", "relates_to"], default: "blocks" }
}, schemaOptions());
TaskDependencySchema.index({ user: 1, predecessor: 1, successor: 1 }, { unique: true });
export const TaskDependency = registerModel("TaskDependency", TaskDependencySchema);
