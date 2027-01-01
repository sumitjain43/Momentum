import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";
const DeveloperWebhookSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  url: { type: String, required: true, trim: true, maxlength: 2000 },
  eventTypes: [{ type: String, trim: true, maxlength: 120 }],
  secretHash: { type: String, required: true, select: false },
  secretCiphertext: { type: String, required: true, select: false },
  status: { type: String, enum: ["active", "revoked"], default: "active", index: true },
  failureCount: { type: Number, min: 0, default: 0 },
  lastDeliveredAt: { type: Date, default: null }
}, schemaOptions());
export const DeveloperWebhook = registerModel("DeveloperWebhook", DeveloperWebhookSchema);
