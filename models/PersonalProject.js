import mongoose from "mongoose";

import { ownedFields, priorityValues, registerModel, schemaOptions } from "@/models/schema-helpers";

const PersonalProjectSchema = new mongoose.Schema(
  {
    ...ownedFields,
    name: { type: String, required: true, trim: true, maxlength: 180, text: true },
    description: { type: String, trim: true, maxlength: 3000, default: "", text: true },
    status: { type: String, enum: ["planned", "active", "paused", "completed", "archived"], default: "planned", index: true },
    priority: { type: String, enum: priorityValues, default: "medium", index: true },
    startAt: { type: Date, default: null },
    dueAt: { type: Date, default: null, index: true },
    color: { type: String, trim: true, default: "#2563eb" }
  },
  schemaOptions()
);

PersonalProjectSchema.index({ user: 1, status: 1, dueAt: 1, isDeleted: 1 });
PersonalProjectSchema.index({ name: "text", description: "text" });

export const PersonalProject = registerModel("PersonalProject", PersonalProjectSchema);
