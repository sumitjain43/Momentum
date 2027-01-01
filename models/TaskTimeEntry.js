import mongoose from "mongoose";

import { ObjectId, ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const TaskTimeEntrySchema = new mongoose.Schema(
  {
    ...ownedFields,
    task: { type: ObjectId, ref: "Task", required: true, index: true },
    minutes: { type: Number, required: true, min: 1, max: 1440 },
    loggedAt: { type: Date, default: Date.now, index: true },
    startedAt: { type: Date, default: null },
    endedAt: { type: Date, default: null },
    note: { type: String, trim: true, maxlength: 2000, default: "" },
    source: { type: String, enum: ["manual", "completion", "imported"], default: "manual" },
    idempotencyKey: { type: String, trim: true, maxlength: 180, default: null }
  },
  schemaOptions()
);

TaskTimeEntrySchema.index({ user: 1, task: 1, loggedAt: -1, isDeleted: 1 });
TaskTimeEntrySchema.index({ user: 1, idempotencyKey: 1 }, { unique: true, sparse: true });

export const TaskTimeEntry = registerModel("TaskTimeEntry", TaskTimeEntrySchema);
