import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const PrivacyRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  type: { type: String, enum: ["export", "delete"], required: true },
  scope: { type: String, enum: ["account", "ai", "workspace"], default: "account" },
  status: { type: String, enum: ["queued", "processing", "completed", "failed", "cancelled"], default: "queued", index: true },
  confirmation: { type: String, default: null },
  archive: { type: mongoose.Schema.Types.Mixed, default: null, select: false },
  downloadTokenHash: { type: String, default: null, select: false },
  downloadExpiresAt: { type: Date, default: null },
  downloadedAt: { type: Date, default: null },
  completedAt: { type: Date, default: null },
  error: { type: String, default: null }
}, schemaOptions());

PrivacyRequestSchema.index({ user: 1, type: 1, status: 1 });
export const PrivacyRequest = registerModel("PrivacyRequest", PrivacyRequestSchema);
