import mongoose from "mongoose";

import { ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const CategorySchema = new mongoose.Schema(
  {
    ...ownedFields,
    name: { type: String, required: true, trim: true, maxlength: 80 },
    icon: { type: String, trim: true, default: "circle" },
    color: { type: String, trim: true, default: "#2563eb" },
    type: {
      type: String,
      enum: ["task", "habit", "goal", "event", "general"],
      default: "general",
      index: true
    },
    order: { type: Number, default: 0 }
  },
  schemaOptions()
);

CategorySchema.index({ user: 1, name: 1, type: 1, isDeleted: 1 }, { unique: true });
CategorySchema.index({ user: 1, order: 1 });

export const Category = registerModel("Category", CategorySchema);
