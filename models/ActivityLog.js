import mongoose from "mongoose";

import { ObjectId, ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const ActivityLogSchema = new mongoose.Schema(
  {
    ...ownedFields,
    action: { type: String, required: true, trim: true, index: true },
    entityType: {
      type: String,
      enum: ["task", "subtask", "habit", "habit_log", "goal", "milestone", "category", "profile", "settings", "achievement", "badge", "project", "event"],
      required: true,
      index: true
    },
    entityId: { type: ObjectId, default: null, index: true },
    message: { type: String, trim: true, default: "" },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
    occurredAt: { type: Date, default: Date.now, index: true }
  },
  schemaOptions()
);

ActivityLogSchema.index({ user: 1, occurredAt: -1, isDeleted: 1 });

export const ActivityLog = registerModel("ActivityLog", ActivityLogSchema);
