import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";
const LearningAssignmentSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  learner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, maxlength: 300 },
  resourceUrl: { type: String, trim: true, maxlength: 2000, default: "" },
  dueAt: { type: Date, default: null },
  status: { type: String, enum: ["assigned", "in_progress", "completed", "cancelled"], default: "assigned", index: true },
  evidence: [{ type: String, trim: true, maxlength: 2000 }],
  evidenceVisibility: { type: String, enum: ["private", "manager_aggregate"], default: "private" },
  completedAt: { type: Date, default: null }
}, schemaOptions());
LearningAssignmentSchema.index({ workspace: 1, learner: 1, status: 1 });
export const LearningAssignment = registerModel("LearningAssignment", LearningAssignmentSchema);
