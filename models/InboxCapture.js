import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const InboxCaptureSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null, index: true },
  source: { type: String, enum: ["manual", "voice", "email", "calendar", "browser", "api"], default: "manual", index: true },
  content: { type: String, required: true, trim: true, maxlength: 10000 },
  title: { type: String, trim: true, maxlength: 240, default: "" },
  metadata: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  dedupeKey: { type: String, trim: true, maxlength: 128, default: null, index: true },
  status: { type: String, enum: ["inbox", "triaged", "converted", "dismissed"], default: "inbox", index: true },
  convertedType: { type: String, enum: ["task", "goal", "note", "habit", null], default: null },
  convertedId: { type: mongoose.Schema.Types.ObjectId, default: null }
}, schemaOptions());

InboxCaptureSchema.index({ user: 1, status: 1, createdAt: -1 });
InboxCaptureSchema.index({ user: 1, dedupeKey: 1 }, { unique: true, sparse: true, name: "inbox_capture_dedupe_unique" });
export const InboxCapture = registerModel("InboxCapture", InboxCaptureSchema);
