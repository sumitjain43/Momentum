import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const WorkspaceReviewSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  subjectType: { type: String, enum: ["project", "assignment", "objective", "weekly_plan"], required: true },
  subjectId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  body: { type: String, required: true, trim: true, maxlength: 5000 },
  decision: { type: String, enum: ["note", "approve", "request_change", "block"], default: "note" },
  visibility: { type: String, enum: ["workspace", "private"], default: "workspace" }
}, schemaOptions());

WorkspaceReviewSchema.index({ workspace: 1, subjectType: 1, subjectId: 1, createdAt: -1 });
export const WorkspaceReview = registerModel("WorkspaceReview", WorkspaceReviewSchema);
