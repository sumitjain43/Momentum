import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const EntitlementSchema = new mongoose.Schema(
  {
    subjectType: { type: String, enum: ["user", "workspace"], required: true },
    subject: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    plan: { type: String, default: "free", trim: true },
    source: { type: String, enum: ["legacy_subscription", "workspace", "manual", "default"], default: "default" },
    features: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    limits: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
    status: { type: String, enum: ["active", "inactive"], default: "active", index: true },
    validUntil: { type: Date, default: null }
  },
  schemaOptions()
);

EntitlementSchema.index({ subjectType: 1, subject: 1 }, { unique: true, name: "entitlement_subject_unique" });
export const Entitlement = registerModel("Entitlement", EntitlementSchema);
