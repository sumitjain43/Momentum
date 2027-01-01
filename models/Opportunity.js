import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const OpportunitySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  kind: { type: String, enum: ["job", "internship", "hackathon", "gsoc", "scholarship", "open_source", "other"], default: "job", index: true },
  company: { type: String, trim: true, maxlength: 180 },
  role: { type: String, required: true, trim: true, maxlength: 180 },
  sourceUrl: { type: String, trim: true, maxlength: 2000 },
  source: { type: String, trim: true, maxlength: 120 },
  stage: { type: String, enum: ["saved", "researching", "applied", "screening", "interview", "offer", "accepted", "rejected", "withdrawn"], default: "saved", index: true },
  deadline: { type: Date, default: null, index: true },
  followUpAt: { type: Date, default: null, index: true },
  notes: { type: String, trim: true, maxlength: 5000, default: "" },
  offer: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  isDeleted: { type: Boolean, default: false, index: true },
  deletedAt: { type: Date, default: null }
}, schemaOptions());

OpportunitySchema.index({ user: 1, stage: 1, deadline: 1, isDeleted: 1 });
export const Opportunity = registerModel("Opportunity", OpportunitySchema);
