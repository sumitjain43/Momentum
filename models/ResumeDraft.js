import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const ResumeDraftSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  targetRole: { type: String, trim: true, maxlength: 180 },
  facts: [{ type: String, trim: true, maxlength: 1200 }],
  bullets: [{ text: { type: String, required: true, trim: true, maxlength: 500 }, evidence: [{ type: String, trim: true, maxlength: 1200 }], status: { type: String, enum: ["draft", "reviewed", "approved"], default: "draft" } }],
  portfolioPlan: [{ title: { type: String, required: true, trim: true, maxlength: 180 }, description: { type: String, trim: true, maxlength: 1200 }, evidence: [{ type: String, trim: true, maxlength: 1200 }], status: { type: String, enum: ["planned", "in_progress", "complete"], default: "planned" } }],
  status: { type: String, enum: ["draft", "reviewed", "archived"], default: "draft", index: true }
}, schemaOptions());

export const ResumeDraft = registerModel("ResumeDraft", ResumeDraftSchema);
