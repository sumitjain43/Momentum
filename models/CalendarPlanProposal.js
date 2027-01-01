import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const CalendarPlanProposalSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    idempotencyKey: { type: String, required: true, trim: true, maxlength: 180 },
    inputSnapshot: { type: mongoose.Schema.Types.Mixed, required: true },
    items: { type: mongoose.Schema.Types.Mixed, default: () => [] },
    unscheduled: { type: mongoose.Schema.Types.Mixed, default: () => [] },
    status: { type: String, enum: ["draft", "executing", "executed", "failed", "expired", "revoked"], default: "draft", index: true },
    expiresAt: { type: Date, required: true, index: true },
    approvedAt: { type: Date, default: null },
    executedAt: { type: Date, default: null },
    executionAttempt: { type: Number, min: 0, default: 0 },
    executionOutcome: { type: String, enum: ["verified", "partial", "failed", ""], default: "" },
    result: { type: mongoose.Schema.Types.Mixed, default: null },
    verification: { type: mongoose.Schema.Types.Mixed, default: null },
    compensation: { type: mongoose.Schema.Types.Mixed, default: null },
    error: { type: String, trim: true, maxlength: 2000, default: "" }
  },
  schemaOptions()
);

CalendarPlanProposalSchema.index({ user: 1, idempotencyKey: 1 }, { unique: true, name: "calendar_plan_proposal_idempotency" });
CalendarPlanProposalSchema.index({ user: 1, createdAt: -1 });
export const CalendarPlanProposal = registerModel("CalendarPlanProposal", CalendarPlanProposalSchema);
