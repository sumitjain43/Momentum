import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const DeveloperWebhookDeliverySchema = new mongoose.Schema({
  webhook: { type: mongoose.Schema.Types.ObjectId, ref: "DeveloperWebhook", required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  eventId: { type: String, required: true, trim: true, maxlength: 160 },
  eventType: { type: String, required: true, trim: true, maxlength: 120 },
  body: { type: String, required: true, maxlength: 100000 },
  createdTimestamp: { type: Number, required: true },
  status: { type: String, enum: ["queued", "delivering", "delivered", "failed"], default: "queued", index: true },
  workerId: { type: String, trim: true, maxlength: 160, default: "" },
  attempts: { type: Number, min: 0, default: 0 },
  nextAttemptAt: { type: Date, default: Date.now, index: true },
  lastError: { type: String, trim: true, maxlength: 1000, default: "" },
  responseStatus: { type: Number, default: null },
  deliveredAt: { type: Date, default: null }
}, schemaOptions());

DeveloperWebhookDeliverySchema.index({ webhook: 1, eventId: 1 }, { unique: true });
DeveloperWebhookDeliverySchema.index({ status: 1, nextAttemptAt: 1, createdAt: 1 });
export const DeveloperWebhookDelivery = registerModel("DeveloperWebhookDelivery", DeveloperWebhookDeliverySchema);
