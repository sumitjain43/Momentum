import mongoose from "mongoose";

import { ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const AnalyticsSchema = new mongoose.Schema(
  {
    ...ownedFields,
    date: { type: Date, required: true, index: true },
    period: { type: String, enum: ["daily", "weekly", "monthly", "yearly", "lifetime"], default: "daily", index: true },
    taskCompletionRate: { type: Number, min: 0, max: 100, default: 0 },
    habitCompletionRate: { type: Number, min: 0, max: 100, default: 0 },
    goalProgressRate: { type: Number, min: 0, max: 100, default: 0 },
    productivityPercentage: { type: Number, min: 0, max: 100, default: 0 },
    currentStreak: { type: Number, min: 0, default: 0 },
    longestStreak: { type: Number, min: 0, default: 0 },
    categoryBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
    completionTrend: [{ date: Date, value: Number }],
    heatmap: [{ date: Date, value: Number }]
  },
  schemaOptions()
);

AnalyticsSchema.index({ user: 1, period: 1, date: -1, isDeleted: 1 }, { unique: true });

export const Analytics = registerModel("Analytics", AnalyticsSchema);
