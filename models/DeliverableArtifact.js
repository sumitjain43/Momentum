import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const SourceSchema = new mongoose.Schema({
  label: { type: String, trim: true, maxlength: 300 },
  ref: { type: String, trim: true, maxlength: 1000 },
  excerpt: { type: String, trim: true, maxlength: 3000 }
}, { _id: false });

const DeliverableArtifactSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null, index: true },
  task: { type: mongoose.Schema.Types.ObjectId, ref: "Task", default: null, index: true },
  title: { type: String, required: true, trim: true, maxlength: 300 },
  type: { type: String, enum: ["document", "report", "agenda", "proposal", "presentation", "spreadsheet"], required: true },
  body: { type: String, required: true, trim: true, maxlength: 2_000_000 },
  sources: { type: [SourceSchema], default: [] },
  version: { type: Number, default: 1, min: 1 },
  status: { type: String, enum: ["draft", "review", "approved", "archived"], default: "draft", index: true },
  reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  reviewedAt: { type: Date, default: null },
  exportCount: { type: Number, default: 0 }
}, schemaOptions());

DeliverableArtifactSchema.index({ user: 1, task: 1, updatedAt: -1 });
export const DeliverableArtifact = registerModel("DeliverableArtifact", DeliverableArtifactSchema);
