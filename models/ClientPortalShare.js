import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";
const ClientPortalShareSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: "OrganizationProject", required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  clientName: { type: String, required: true, trim: true, maxlength: 200 },
  guestEmailHash: { type: String, required: true, trim: true },
  tokenHash: { type: String, required: true, select: false },
  role: { type: String, enum: ["guest", "approver"], default: "guest" },
  approvedSummary: { type: String, trim: true, maxlength: 10000, default: "" },
  approvedDeliverables: [{ type: mongoose.Schema.Types.ObjectId, ref: "DeliverableArtifact" }],
  status: { type: String, enum: ["active", "revoked"], default: "active", index: true },
  expiresAt: { type: Date, default: null },
  lastAccessedAt: { type: Date, default: null }
}, schemaOptions());
ClientPortalShareSchema.index({ project: 1, guestEmailHash: 1, status: 1 });
export const ClientPortalShare = registerModel("ClientPortalShare", ClientPortalShareSchema);
