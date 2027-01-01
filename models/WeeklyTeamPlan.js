import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const WeeklyTeamPlanSchema = new mongoose.Schema({
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
  weekStart: { type: Date, required: true, index: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  version: { type: Number, default: 1 },
  status: { type: String, enum: ["draft", "published", "reviewed", "archived"], default: "draft", index: true },
  notes: { type: String, trim: true, maxlength: 5000, default: "" },
  assignmentIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "TeamAssignment" }],
  review: { type: mongoose.Schema.Types.Mixed, default: () => ({}) }
}, schemaOptions());

WeeklyTeamPlanSchema.index({ workspace: 1, weekStart: 1, version: 1 }, { unique: true });
export const WeeklyTeamPlan = registerModel("WeeklyTeamPlan", WeeklyTeamPlanSchema);
