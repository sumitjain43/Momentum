import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";
const ConnectorConnectionSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  provider: { type: String, enum: ["google_calendar", "github", "linear", "email", "chat", "meeting", "browser"], required: true, index: true },
  tokenVaultRef: { type: String, required: true, select: false },
  scopes: [{ type: String, trim: true }],
  syncCursor: { type: String, default: "" },
  lastSyncAt: { type: Date, default: null },
  status: { type: String, enum: ["active", "revoked", "error"], default: "active", index: true },
  error: { type: String, trim: true, maxlength: 1000, default: "" }
}, schemaOptions());
ConnectorConnectionSchema.index({ workspace: 1, provider: 1, user: 1, status: 1 });
export const ConnectorConnection = registerModel("ConnectorConnection", ConnectorConnectionSchema);
