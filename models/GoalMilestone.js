import mongoose from "mongoose";

import { ObjectId, ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const GoalMilestoneSchema = new mongoose.Schema(
  {
    ...ownedFields,
    goal: { type: ObjectId, ref: "Goal", required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    description: { type: String, trim: true, default: "" },
    deadline: { type: Date, default: null, index: true },
    order: { type: Number, default: 0, index: true },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    completed: { type: Boolean, default: false, index: true },
    completedAt: { type: Date, default: null }
  },
  schemaOptions()
);

GoalMilestoneSchema.index({ user: 1, goal: 1, order: 1, isDeleted: 1 });

export const GoalMilestone = registerModel("GoalMilestone", GoalMilestoneSchema);
