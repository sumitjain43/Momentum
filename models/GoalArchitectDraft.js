import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const GoalNodeSchema = new mongoose.Schema({
  clientId: { type: String, required: true, trim: true, maxlength: 100 },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, trim: true, maxlength: 2000, default: "" },
  estimateMin: { type: Number, min: 0, default: 0 },
  dueAt: { type: Date, default: null },
  dependsOn: [{ type: String, trim: true }],
  selected: { type: Boolean, default: true },
  sourceRefs: [{ type: String, trim: true, maxlength: 500 }]
}, { _id: true });

const GoalArchitectDraftSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null, index: true },
  goal: { type: String, required: true, trim: true, maxlength: 500 },
  constraints: [{ type: String, trim: true, maxlength: 500 }],
  outcomes: [{ type: String, trim: true, maxlength: 1000 }],
  milestones: { type: [GoalNodeSchema], default: [] },
  questions: [{ type: String, trim: true, maxlength: 500 }],
  resources: [{ url: { type: String, trim: true, maxlength: 2000 }, title: { type: String, trim: true, maxlength: 300 }, sourceDate: { type: Date, default: null } }],
  status: { type: String, enum: ["draft", "accepted", "expired"], default: "draft", index: true },
  idempotencyKey: { type: String, required: true, trim: true, maxlength: 160 },
  acceptedGoal: { type: mongoose.Schema.Types.ObjectId, ref: "Goal", default: null },
  acceptedAt: { type: Date, default: null }
}, schemaOptions());

GoalArchitectDraftSchema.index({ user: 1, idempotencyKey: 1 }, { unique: true });
export const GoalArchitectDraft = registerModel("GoalArchitectDraft", GoalArchitectDraftSchema);
