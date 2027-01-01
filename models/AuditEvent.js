import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const AuditEventSchema = new mongoose.Schema({
  actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null, index: true },
  action: { type: String, required: true, trim: true, maxlength: 100, index: true },
  entityType: { type: String, required: true, trim: true, maxlength: 80 },
  entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
  requestId: { type: String, trim: true, maxlength: 120 },
  metadata: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  occurredAt: { type: Date, default: Date.now, index: true }
}, schemaOptions());

AuditEventSchema.index({ workspace: 1, occurredAt: -1 });
export const AuditEvent = registerModel("AuditEvent", AuditEventSchema);
