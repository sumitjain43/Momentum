import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const DeliverableSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  dueAt: { type: Date, default: null },
  status: { type: String, enum: ["planned", "in_progress", "review", "approved", "cancelled"], default: "planned" },
  notes: { type: String, trim: true, maxlength: 2000, default: "" }
}, { _id: true });

const ClientEngagementSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  clientName: { type: String, required: true, trim: true, maxlength: 180 },
  clientContact: { type: String, trim: true, maxlength: 320 },
  projectName: { type: String, required: true, trim: true, maxlength: 180 },
  scope: { type: String, trim: true, maxlength: 5000, default: "" },
  status: { type: String, enum: ["prospect", "active", "paused", "completed", "archived"], default: "prospect", index: true },
  startAt: { type: Date, default: null },
  endAt: { type: Date, default: null },
  deliverables: [DeliverableSchema],
  privateNotes: { type: String, trim: true, maxlength: 5000, default: "" }
}, schemaOptions());

ClientEngagementSchema.index({ user: 1, status: 1, endAt: 1 });
export const ClientEngagement = registerModel("ClientEngagement", ClientEngagementSchema);
