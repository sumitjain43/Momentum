import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const RecoveryProposalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  taskSnapshots: [{ task: { type: mongoose.Schema.Types.ObjectId, ref: "Task" }, updatedAt: Date }],
  actions: [{ task: { type: mongoose.Schema.Types.ObjectId, ref: "Task" }, action: { type: String, enum: ["defer", "reduce", "split", "drop"] }, newDeadline: Date, minutes: Number }],
  capacityMinutes: { type: Number, required: true },
  appliedSnapshots: [{
    task: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
    deadline: Date,
    isDeleted: Boolean,
    deletedAt: Date,
    status: String,
    completionPercentage: Number,
    completedAt: Date,
    appliedUpdatedAt: Date
  }],
  status: { type: String, enum: ["proposed", "approved", "dismissed", "stale"], default: "proposed", index: true },
  expiresAt: { type: Date, required: true, index: true },
  undoExpiresAt: { type: Date, default: null, index: true },
  undoneAt: { type: Date, default: null }
}, schemaOptions());

export const RecoveryProposal = registerModel("RecoveryProposal", RecoveryProposalSchema);
