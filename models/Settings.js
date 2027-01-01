import mongoose from "mongoose";

import { ownedFields, registerModel, schemaOptions } from "@/models/schema-helpers";

const SettingsSchema = new mongoose.Schema(
  {
    ...ownedFields,
    theme: { type: String, enum: ["light", "dark", "system"], default: "system" },
    language: { type: String, trim: true, default: "en" },
    timezone: { type: String, trim: true, default: "UTC" },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: false },
      sms: { type: Boolean, default: false },
      whatsapp: { type: Boolean, default: false },
      quietHours: {
        enabled: { type: Boolean, default: false },
        start: { type: String, trim: true, default: "22:00" },
        end: { type: String, trim: true, default: "07:00" }
      }
    },
    privacy: {
      profileVisibility: { type: String, enum: ["private", "public"], default: "private" },
      analyticsSharing: { type: Boolean, default: false }
    },
    security: {
      twoFactorEnabled: { type: Boolean, default: false }
    }
  },
  schemaOptions()
);

SettingsSchema.index({ user: 1, isDeleted: 1 }, { unique: true });

export const Settings = registerModel("Settings", SettingsSchema);
