import mongoose from "mongoose";

import { registerModel, schemaOptions } from "@/models/schema-helpers";

const OrganizationSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: true, maxlength: 120 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    status: { type: String, enum: ["active", "suspended", "deleted"], default: "active", index: true },
    timezone: { type: String, trim: true, default: "UTC" },
    settings: { type: mongoose.Schema.Types.Mixed, default: () => ({}) }
  },
  schemaOptions()
);

OrganizationSchema.index({ owner: 1, status: 1 });

export const Organization = registerModel("Organization", OrganizationSchema);
