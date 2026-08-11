import mongoose from "mongoose";

import { ObjectId, habitStatusValues, ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const HabitSchema = new mongoose.Schema(
  {
    ...ownedFields,
    title: { type: String, required: true, trim: true, maxlength: 180, text: true },
    description: { type: String, trim: true, default: "", text: true },
    type: { type: String, enum: ["daily", "weekly", "monthly"], default: "daily", index: true },
    category: { type: ObjectId, ref: "Category", default: null, index: true },
    target: { type: Number, min: 1, default: 1 },
    unit: { type: String, trim: true, default: "times" },
    schedule: {
      daysOfWeek: [{ type: Number, min: 0, max: 6 }],
      daysOfMonth: [{ type: Number, min: 1, max: 31 }],
      reminderTime: { type: String, trim: true, default: "" }
    },
    color: { type: String, trim: true, default: "#16a34a" },
    icon: { type: String, trim: true, default: "check-circle" },
    status: { type: String, enum: habitStatusValues, default: "active", index: true },
    pausedAt: { type: Date, default: null },
    currentStreak: { type: Number, min: 0, default: 0 },
    longestStreak: { type: Number, min: 0, default: 0 }
  },
  schemaOptions()
);

HabitSchema.index({ user: 1, status: 1, type: 1, isDeleted: 1 });
HabitSchema.index({ title: "text", description: "text" });

export const Habit = registerModel("Habit", HabitSchema);
