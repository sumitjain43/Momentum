import mongoose from "mongoose";

import { ObjectId, ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const HabitLogSchema = new mongoose.Schema(
  {
    ...ownedFields,
    habit: { type: ObjectId, ref: "Habit", required: true, index: true },
    date: { type: Date, required: true, index: true },
    status: { type: String, enum: ["completed", "skipped", "missed"], required: true, index: true },
    value: { type: Number, min: 0, default: 1 },
    notes: { type: String, trim: true, default: "" }
  },
  schemaOptions()
);

HabitLogSchema.index({ user: 1, habit: 1, date: 1, isDeleted: 1 }, { unique: true });
HabitLogSchema.index({ user: 1, date: 1, status: 1 });

export const HabitLog = registerModel("HabitLog", HabitLogSchema);
