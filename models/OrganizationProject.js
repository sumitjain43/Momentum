import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const OrganizationProjectSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  name: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, trim: true, maxlength: 3000, default: "" },
  status: { type: String, enum: ["planned", "active", "paused", "completed", "archived"], default: "planned", index: true },
  startAt: { type: Date, default: null },
  dueAt: { type: Date, default: null },
  memberIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }]
}, schemaOptions());

OrganizationProjectSchema.index({ workspace: 1, status: 1, dueAt: 1 });
export const OrganizationProject = registerModel("OrganizationProject", OrganizationProjectSchema);
