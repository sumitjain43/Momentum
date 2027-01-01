import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const SkillSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  level: { type: String, enum: ["unknown", "beginner", "intermediate", "advanced"], default: "unknown" },
  evidence: [{ type: String, trim: true, maxlength: 500 }],
  targetLevel: { type: String, enum: ["beginner", "intermediate", "advanced", "expert"], default: "intermediate" },
  status: { type: String, enum: ["unknown", "in_progress", "verified"], default: "unknown" }
}, { _id: true });

const MilestoneSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  dueAt: { type: Date, default: null },
  status: { type: String, enum: ["planned", "active", "completed"], default: "planned" },
  evidence: [{ type: String, trim: true, maxlength: 500 }]
}, { _id: true });

const CareerRoadmapSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  targetRole: { type: String, required: true, trim: true, maxlength: 180 },
  timelineMonths: { type: Number, min: 1, max: 120, default: 12 },
  experienceLevel: { type: String, enum: ["student", "entry", "mid", "senior", "lead"], default: "entry" },
  learningPreferences: [{ type: String, trim: true, maxlength: 80 }],
  sourceFacts: [{ type: String, trim: true, maxlength: 1000 }],
  skills: [SkillSchema],
  milestones: [MilestoneSchema],
  status: { type: String, enum: ["draft", "active", "archived"], default: "draft", index: true }
}, schemaOptions());

CareerRoadmapSchema.index({ user: 1, status: 1, updatedAt: -1 });
export const CareerRoadmap = registerModel("CareerRoadmap", CareerRoadmapSchema);
