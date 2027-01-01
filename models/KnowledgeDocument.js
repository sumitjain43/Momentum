import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const KnowledgeDocumentSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: { type: String, required: true, trim: true, maxlength: 300 },
  content: { type: String, required: true, trim: true, maxlength: 2_000_000 },
  sourceUrl: { type: String, trim: true, maxlength: 2000, default: "" },
  sourceDate: { type: Date, default: null },
  visibility: { type: String, enum: ["private", "workspace"], default: "workspace", index: true },
  allowedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  status: { type: String, enum: ["active", "revoked", "deleted"], default: "active", index: true },
  permissionsVersion: { type: Number, default: 1 },
  chunkVersion: { type: Number, default: 1 }
}, schemaOptions());

KnowledgeDocumentSchema.index({ workspace: 1, status: 1, updatedAt: -1 });
export const KnowledgeDocument = registerModel("KnowledgeDocument", KnowledgeDocumentSchema);
