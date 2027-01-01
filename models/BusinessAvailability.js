import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const AvailabilityBlockSchema = new mongoose.Schema({
  dayOfWeek: { type: Number, min: 0, max: 6, required: true },
  startMinute: { type: Number, min: 0, max: 1439, required: true },
  endMinute: { type: Number, min: 1, max: 1440, required: true }
}, { _id: false });

const BusinessAvailabilitySchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  mode: { type: String, enum: ["declared", "free_busy"], default: "declared" },
  shareEnabled: { type: Boolean, default: false, index: true },
  timezone: { type: String, trim: true, maxlength: 80, default: "UTC" },
  weekly: { type: [AvailabilityBlockSchema], default: [] }
}, schemaOptions());

BusinessAvailabilitySchema.index({ workspace: 1, user: 1 }, { unique: true, name: "business_availability_unique" });
BusinessAvailabilitySchema.index({ workspace: 1, shareEnabled: 1 });

export const BusinessAvailability = registerModel("BusinessAvailability", BusinessAvailabilitySchema);
