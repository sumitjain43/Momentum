import mongoose from "mongoose";

import { registerModel, schemaOptions, softDeleteFields } from "@/models/schema-helpers";

const BadgeSchema = new mongoose.Schema(
  {
    ...softDeleteFields,
    key: { type: String, required: true, trim: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    icon: { type: String, trim: true, default: "award" },
    color: { type: String, trim: true, default: "#f59e0b" },
    criteria: { type: mongoose.Schema.Types.Mixed, default: {} },
    active: { type: Boolean, default: true, index: true }
  },
  schemaOptions()
);

export const Badge = registerModel("Badge", BadgeSchema);
