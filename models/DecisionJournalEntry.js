import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const OptionSchema = new mongoose.Schema({
  label: { type: String, required: true, trim: true, maxlength: 300 },
  pros: [{ type: String, trim: true, maxlength: 500 }],
  cons: [{ type: String, trim: true, maxlength: 500 }],
  selected: { type: Boolean, default: false }
}, { _id: true });

const DecisionJournalEntrySchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  journalId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
  version: { type: Number, required: true, min: 1 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  question: { type: String, required: true, trim: true, maxlength: 2000 },
  options: { type: [OptionSchema], default: [] },
  decision: { type: String, trim: true, maxlength: 2000, default: "" },
  rationale: { type: String, trim: true, maxlength: 5000, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  evidence: [{ type: String, trim: true, maxlength: 2000 }],
  followUp: { type: String, trim: true, maxlength: 2000, default: "" },
  reviewDate: { type: Date, default: null },
  status: { type: String, enum: ["draft", "final", "superseded"], default: "draft", index: true },
  supersedes: { type: mongoose.Schema.Types.ObjectId, ref: "DecisionJournalEntry", default: null },
  finalizedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  finalizedAt: { type: Date, default: null }
}, schemaOptions());

DecisionJournalEntrySchema.index({ workspace: 1, journalId: 1, version: 1 }, { unique: true });
DecisionJournalEntrySchema.index({ workspace: 1, status: 1, reviewDate: 1 });
export const DecisionJournalEntry = registerModel("DecisionJournalEntry", DecisionJournalEntrySchema);
