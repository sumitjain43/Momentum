import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const ConsentRecordSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  purpose: { type: String, enum: ["ai_processing", "analytics", "marketing", "connector"], required: true },
  version: { type: String, required: true, trim: true, maxlength: 40 },
  status: { type: String, enum: ["granted", "revoked"], required: true },
  grantedAt: { type: Date, default: null },
  revokedAt: { type: Date, default: null },
  source: { type: String, default: "settings", trim: true, maxlength: 60 }
}, schemaOptions());

ConsentRecordSchema.index({ user: 1, purpose: 1 }, { unique: true, name: "consent_user_purpose_unique" });
export const ConsentRecord = registerModel("ConsentRecord", ConsentRecordSchema);
