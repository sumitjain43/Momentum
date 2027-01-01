import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const BillingCaseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  paymentId: { type: mongoose.Schema.Types.ObjectId, ref: "Payment", default: null },
  subscriptionId: { type: mongoose.Schema.Types.ObjectId, ref: "Subscription", default: null },
  reason: { type: String, enum: ["payment_failed", "refund_request", "refund_processed", "chargeback", "billing_question"], required: true },
  providerReference: { type: String, trim: true, maxlength: 300, default: "" },
  caseKey: { type: String, required: true, trim: true, maxlength: 300 },
  note: { type: String, trim: true, maxlength: 2000, default: "" },
  status: { type: String, enum: ["open", "in_review", "resolved", "closed"], default: "open", index: true },
  resolution: { type: String, trim: true, maxlength: 1000, default: "" },
  resolvedAt: { type: Date, default: null }
}, schemaOptions());

BillingCaseSchema.index({ userId: 1, caseKey: 1 }, { unique: true, name: "billing_case_user_key" });
export const BillingCase = registerModel("BillingCase", BillingCaseSchema);
