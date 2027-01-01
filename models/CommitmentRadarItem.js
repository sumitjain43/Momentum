import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const CommitmentRadarItemSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  kind: { type: String, enum: ["commitment", "scope_change", "follow_up", "unmet_decision"], required: true, index: true },
  statement: { type: String, required: true, trim: true, maxlength: 2000 },
  source: {
    type: { type: String, enum: ["meeting", "email", "chat", "tracker", "manual"], required: true },
    ref: { type: String, trim: true, maxlength: 500, default: "" },
    url: { type: String, trim: true, maxlength: 2000, default: "" },
    title: { type: String, trim: true, maxlength: 300, default: "" },
    observedAt: { type: Date, default: null }
  },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  dueAt: { type: Date, default: null },
  confidence: { type: Number, min: 0, max: 1, required: true },
  dedupeKey: { type: String, required: true, trim: true, maxlength: 300 },
  status: { type: String, enum: ["draft", "accepted", "dismissed", "resolved"], default: "draft", index: true },
  requiresReview: { type: Boolean, default: true },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  approvedAt: { type: Date, default: null },
  resolutionNote: { type: String, trim: true, maxlength: 1000, default: "" }
}, schemaOptions());

CommitmentRadarItemSchema.index({ workspace: 1, dedupeKey: 1 }, { unique: true });
CommitmentRadarItemSchema.index({ workspace: 1, status: 1, dueAt: 1 });
export const CommitmentRadarItem = registerModel("CommitmentRadarItem", CommitmentRadarItemSchema);
