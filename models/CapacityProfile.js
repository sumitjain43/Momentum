import mongoose from "mongoose";

import { ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const CapacityProfileSchema = new mongoose.Schema(
  {
    ...ownedFields,
    weeklyCapacityMinutes: { type: Number, min: 0, max: 10080, default: 2400 },
    dailyCapacityMinutes: { type: Number, min: 0, max: 1440, default: 480 },
    bufferPercent: { type: Number, min: 0, max: 90, default: 20 },
    preferredSessionMinutes: { type: Number, min: 15, max: 240, default: 60 },
    workDays: [{ type: Number, min: 0, max: 6 }],
    timezone: { type: String, trim: true, default: "UTC" }
  },
  schemaOptions()
);

CapacityProfileSchema.index({ user: 1, workspace: 1 }, { unique: true });

export const CapacityProfile = registerModel("CapacityProfile", CapacityProfileSchema);
