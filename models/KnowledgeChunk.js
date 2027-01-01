import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const KnowledgeChunkSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  document: { type: mongoose.Schema.Types.ObjectId, ref: "KnowledgeDocument", required: true, index: true },
  content: { type: String, required: true, trim: true, maxlength: 12000 },
  offset: { type: Number, min: 0, required: true },
  permissionsVersion: { type: Number, required: true },
  embeddingVersion: { type: String, default: "keyword-v1" },
  isDeleted: { type: Boolean, default: false, index: true }
}, schemaOptions());

KnowledgeChunkSchema.index({ document: 1, offset: 1 }, { unique: true });
export const KnowledgeChunk = registerModel("KnowledgeChunk", KnowledgeChunkSchema);
