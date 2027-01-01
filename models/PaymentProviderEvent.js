import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const PaymentProviderEventSchema = new mongoose.Schema({
  provider: { type: String, enum: ["razorpay", "stripe"], required: true },
  eventId: { type: String, required: true, trim: true, maxlength: 300 },
  eventType: { type: String, required: true, trim: true, maxlength: 160 },
  payloadHash: { type: String, required: true, trim: true, maxlength: 128 },
  occurredAt: { type: Date, default: null },
  status: { type: String, enum: ["processing", "succeeded", "ignored", "failed"], default: "processing", index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
  error: { type: String, trim: true, maxlength: 1000, default: "" },
  processedAt: { type: Date, default: null }
}, schemaOptions());

PaymentProviderEventSchema.index({ provider: 1, eventId: 1 }, { unique: true, name: "payment_provider_event_unique" });
export const PaymentProviderEvent = registerModel("PaymentProviderEvent", PaymentProviderEventSchema);
