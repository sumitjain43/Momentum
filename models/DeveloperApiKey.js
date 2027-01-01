import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";
const DeveloperApiKeySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  prefix: { type: String, required: true, trim: true, unique: true },
  secretHash: { type: String, required: true, select: false },
  scopes: [{ type: String, enum: ["read", "write", "webhooks"] }],
  status: { type: String, enum: ["active", "revoked"], default: "active", index: true },
  lastUsedAt: { type: Date, default: null },
  expiresAt: { type: Date, default: null }
}, schemaOptions());
export const DeveloperApiKey = registerModel("DeveloperApiKey", DeveloperApiKeySchema);
