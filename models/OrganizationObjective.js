import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const KeyResultSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 240 },
  target: { type: Number, default: null },
  current: { type: Number, default: 0 },
  unit: { type: String, trim: true, maxlength: 40 },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
}, { _id: true });

const OrganizationObjectiveSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, maxlength: 240 },
  description: { type: String, trim: true, maxlength: 3000, default: "" },
  period: { type: String, trim: true, maxlength: 40, default: "quarter" },
  status: { type: String, enum: ["draft", "active", "completed", "cancelled"], default: "draft", index: true },
  keyResults: [KeyResultSchema]
}, schemaOptions());

OrganizationObjectiveSchema.index({ organization: 1, status: 1, updatedAt: -1 });
export const OrganizationObjective = registerModel("OrganizationObjective", OrganizationObjectiveSchema);
