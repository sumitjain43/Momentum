import mongoose from "mongoose";

import { ObjectId, ownedFields, registerModel, schemaOptions, taskStatusValues } from "@/models/schema-helpers";

const SubTaskSchema = new mongoose.Schema(
  {
    ...ownedFields,
    task: { type: ObjectId, ref: "Task", required: true, index: true },
    parentSubTask: { type: ObjectId, ref: "SubTask", default: null, index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    status: { type: String, enum: taskStatusValues, default: "todo", index: true },
    order: { type: Number, default: 0, index: true },
    completion: { type: Boolean, default: false, index: true },
    progress: { type: Number, min: 0, max: 100, default: 0 },
    completedAt: { type: Date, default: null }
  },
  schemaOptions()
);

SubTaskSchema.index({ user: 1, task: 1, order: 1, isDeleted: 1 });

export const SubTask = registerModel("SubTask", SubTaskSchema);
