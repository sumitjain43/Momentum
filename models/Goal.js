import mongoose from "mongoose";

import { ObjectId, goalStatusValues, ownedFields, priorityValues, registerModel, schemaOptions } from "@/models/schema-helpers";

const GoalSchema = new mongoose.Schema(
  {
    ...ownedFields,
    title: { type: String, required: true, trim: true, maxlength: 180, text: true },
    description: { type: String, trim: true, default: "", text: true },
    deadline: { type: Date, default: null, index: true },
    priority: { type: String, enum: priorityValues, default: "medium", index: true },
    category: { type: ObjectId, ref: "Category", default: null, index: true },
    target: { type: Number, min: 0, default: 100 },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    status: { type: String, enum: goalStatusValues, default: "active", index: true },
    notes: { type: String, trim: true, default: "", text: true },
    completedAt: { type: Date, default: null },
    archivedAt: { type: Date, default: null }
  },
  schemaOptions()
);

GoalSchema.index({ user: 1, status: 1, deadline: 1, isDeleted: 1 });
GoalSchema.index({ title: "text", description: "text", notes: "text" });

export const Goal = registerModel("Goal", GoalSchema);
