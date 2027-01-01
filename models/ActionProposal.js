import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const ActionProposalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null, index: true },
  actionType: { type: String, enum: ["task_create", "task_update", "calendar_event_create"], required: true },
  targetId: { type: mongoose.Schema.Types.ObjectId, default: null },
  actionData: { type: mongoose.Schema.Types.Mixed, required: true },
  diff: { type: mongoose.Schema.Types.Mixed, required: true },
  rationale: { type: String, trim: true, maxlength: 3000, default: "" },
  sources: [{ type: String, trim: true, maxlength: 1000 }],
  risk: { type: String, enum: ["low", "medium", "high"], default: "low" },
  versionToken: { type: String, required: true, maxlength: 200 },
  approvalPolicyVersion: { type: String, required: true, default: "action-policy.v1", maxlength: 80 },
  approvedDiff: { type: mongoose.Schema.Types.Mixed, default: null },
  idempotencyKey: { type: String, required: true, trim: true, maxlength: 160 },
  status: { type: String, enum: ["draft", "approved", "executing", "rejected", "revoked", "expired", "executed", "failed"], default: "draft", index: true },
  expiresAt: { type: Date, required: true, index: true },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  approvedAt: { type: Date, default: null },
  executedAt: { type: Date, default: null },
  executionStartedAt: { type: Date, default: null },
  executionAttempt: { type: Number, min: 0, default: 0 },
  executionOutcome: { type: String, enum: ["verified", "partial", "unverified", "failed", ""], default: "" },
  verification: { type: mongoose.Schema.Types.Mixed, default: null },
  compensation: { type: mongoose.Schema.Types.Mixed, default: null },
  result: { type: mongoose.Schema.Types.Mixed, default: null },
  error: { type: String, trim: true, maxlength: 2000, default: "" }
}, schemaOptions());

ActionProposalSchema.index({ user: 1, idempotencyKey: 1 }, { unique: true });
export const ActionProposal = registerModel("ActionProposal", ActionProposalSchema);
