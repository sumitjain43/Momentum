import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const AgentStepSchema = new mongoose.Schema({
  tool: { type: String, required: true, trim: true, maxlength: 100 },
  input: { type: mongoose.Schema.Types.Mixed, default: () => ({}) },
  independent: { type: Boolean, default: false },
  status: { type: String, enum: ["pending", "running", "succeeded", "failed", "blocked"], default: "pending" },
  output: { type: mongoose.Schema.Types.Mixed, default: null },
  startedAt: { type: Date, default: null },
  endedAt: { type: Date, default: null },
  error: { type: String, trim: true, maxlength: 1000, default: "" }
}, { _id: true });

const AgentRunSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", default: null, index: true },
  role: { type: String, enum: ["planning", "research", "analytics", "project", "knowledge", "review", "learning", "career", "automation"], required: true },
  taskRef: { type: String, trim: true, maxlength: 300, default: "" },
  allowedTools: [{ type: String, trim: true }],
  maxSteps: { type: Number, min: 1, max: 20, default: 5 },
  runtimeBudgetMs: { type: Number, min: 100, max: 120000, default: 30000 },
  costBudgetMicros: { type: Number, min: 0, default: 0 },
  steps: { type: [AgentStepSchema], default: [] },
  status: { type: String, enum: ["planned", "running", "succeeded", "failed", "blocked"], default: "planned", index: true },
  fallback: { type: String, trim: true, maxlength: 1000, default: "Return a manual checklist for the user." },
  totalCostMicros: { type: Number, min: 0, default: 0 },
  startedAt: { type: Date, default: null },
  endedAt: { type: Date, default: null }
}, schemaOptions());

AgentRunSchema.index({ user: 1, createdAt: -1 });
export const AgentRun = registerModel("AgentRun", AgentRunSchema);
