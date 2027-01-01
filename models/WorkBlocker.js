import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const WorkBlockerSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: "OrganizationProject", default: null, index: true },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  title: { type: String, required: true, trim: true, maxlength: 240 },
  description: { type: String, trim: true, maxlength: 3000, default: "" },
  severity: { type: String, enum: ["low", "medium", "high", "critical"], default: "medium", index: true },
  status: { type: String, enum: ["open", "in_progress", "resolved", "wont_fix"], default: "open", index: true },
  resolution: { type: String, trim: true, maxlength: 3000, default: "" },
  resolvedAt: { type: Date, default: null }
}, schemaOptions());

WorkBlockerSchema.index({ workspace: 1, status: 1, severity: 1, createdAt: -1 });
export const WorkBlocker = registerModel("WorkBlocker", WorkBlockerSchema);
