import mongoose from "mongoose";

import { ObjectId, ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const CalendarEventSchema = new mongoose.Schema(
  {
    ...ownedFields,
    title: { type: String, required: true, trim: true, maxlength: 180, text: true },
    description: { type: String, trim: true, default: "", text: true },
    start: { type: Date, required: true, index: true },
    end: { type: Date, default: null, index: true },
    allDay: { type: Boolean, default: false },
    color: { type: String, trim: true, default: "#0f766e" },
    sourceType: { type: String, enum: ["manual", "task", "habit", "goal"], default: "manual", index: true },
    sourceId: { type: ObjectId, default: null, index: true },
    location: { type: String, trim: true, default: "" }
  },
  schemaOptions()
);

CalendarEventSchema.index({ user: 1, start: 1, end: 1, isDeleted: 1 });
CalendarEventSchema.index({ title: "text", description: "text" });

export const CalendarEvent = registerModel("CalendarEvent", CalendarEventSchema);
