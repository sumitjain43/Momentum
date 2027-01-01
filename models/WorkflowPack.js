import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";
const WorkflowPackSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  department: { type: String, enum: ["operations", "marketing", "support", "sales", "custom"], required: true },
  name: { type: String, required: true, trim: true, maxlength: 200 },
  namedBuyer: { type: String, required: true, trim: true, maxlength: 200 },
  problem: { type: String, required: true, trim: true, maxlength: 2000 },
  successBaseline: { type: String, required: true, trim: true, maxlength: 1000 },
  permissionReview: { type: String, required: true, trim: true, maxlength: 2000 },
  template: { type: mongoose.Schema.Types.Mixed, default: () => ({ steps: [] }) },
  status: { type: String, enum: ["draft", "pilot", "paused", "released"], default: "draft", index: true }
}, schemaOptions());
WorkflowPackSchema.index({ workspace: 1, department: 1, status: 1 });
export const WorkflowPack = registerModel("WorkflowPack", WorkflowPackSchema);
