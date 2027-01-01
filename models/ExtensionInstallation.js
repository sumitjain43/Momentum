import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const ExtensionInstallationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  workspaceId: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null, index: true },
  extensionId: { type: String, required: true, trim: true, maxlength: 80 },
  version: { type: String, required: true, trim: true, maxlength: 30 },
  permissions: [{ type: String, trim: true, maxlength: 80 }],
  status: { type: String, enum: ["installed", "revoked"], default: "installed", index: true },
  grantedAt: { type: Date, default: Date.now },
  revokedAt: { type: Date, default: null }
}, schemaOptions());

ExtensionInstallationSchema.index({ userId: 1, workspaceId: 1, extensionId: 1 }, { unique: true, name: "extension_installation_unique" });
export const ExtensionInstallation = registerModel("ExtensionInstallation", ExtensionInstallationSchema);
