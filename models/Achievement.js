import mongoose from "mongoose";

import { ObjectId, ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const AchievementSchema = new mongoose.Schema(
  {
    ...ownedFields,
    badge: { type: ObjectId, ref: "Badge", default: null, index: true },
    key: { type: String, required: true, trim: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    earnedAt: { type: Date, default: Date.now, index: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  schemaOptions()
);

AchievementSchema.index({ user: 1, key: 1, isDeleted: 1 }, { unique: true });

export const Achievement = registerModel("Achievement", AchievementSchema);
