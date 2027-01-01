import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";
const ExternalReferenceSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  connector: { type: mongoose.Schema.Types.ObjectId, ref: "ConnectorConnection", required: true, index: true },
  entityType: { type: String, required: true, trim: true, maxlength: 100 },
  providerId: { type: String, required: true, trim: true, maxlength: 300 },
  resourceId: { type: mongoose.Schema.Types.ObjectId, default: null },
  upstreamVersion: { type: String, trim: true, maxlength: 300, default: "" },
  upstreamUrl: { type: String, trim: true, maxlength: 2000, default: "" },
  syncStatus: { type: String, enum: ["synced", "stale", "conflict", "deleted"], default: "synced", index: true },
  lastSeenAt: { type: Date, default: null }
}, schemaOptions());
ExternalReferenceSchema.index({ connector: 1, entityType: 1, providerId: 1 }, { unique: true });
export const ExternalReference = registerModel("ExternalReference", ExternalReferenceSchema);
