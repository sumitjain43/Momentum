import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const TeamAssignmentSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: "OrganizationProject", default: null, index: true },
  assignee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, maxlength: 240 },
  description: { type: String, trim: true, maxlength: 3000, default: "" },
  estimatedMinutes: { type: Number, min: 0, default: 0 },
  dueAt: { type: Date, default: null },
  status: { type: String, enum: ["planned", "accepted", "declined", "in_progress", "blocked", "completed"], default: "planned", index: true },
  declineReason: { type: String, trim: true, maxlength: 1000, default: "" }
}, schemaOptions());

TeamAssignmentSchema.index({ workspace: 1, assignee: 1, status: 1, dueAt: 1 });
export const TeamAssignment = registerModel("TeamAssignment", TeamAssignmentSchema);
