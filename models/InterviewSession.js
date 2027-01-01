import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const QuestionSchema = new mongoose.Schema({
  prompt: { type: String, required: true, trim: true, maxlength: 1000 },
  category: { type: String, enum: ["behavioral", "technical", "situational", "role_specific"], default: "behavioral" },
  answer: { type: String, trim: true, maxlength: 8000, default: "" },
  feedback: { type: String, trim: true, maxlength: 3000, default: "" },
  rubric: { clarity: { type: Number, min: 0, max: 5, default: null }, relevance: { type: Number, min: 0, max: 5, default: null }, evidence: { type: Number, min: 0, max: 5, default: null } },
  revisionTask: { type: String, trim: true, maxlength: 500, default: "" }
}, { _id: true });

const InterviewSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  role: { type: String, required: true, trim: true, maxlength: 180 },
  seniority: { type: String, enum: ["student", "entry", "mid", "senior", "lead"], default: "entry" },
  mode: { type: String, enum: ["text", "voice"], default: "text" },
  questions: [QuestionSchema],
  status: { type: String, enum: ["draft", "active", "completed", "archived"], default: "draft", index: true },
  overallScore: { type: Number, min: 0, max: 5, default: null }
}, schemaOptions());

export const InterviewSession = registerModel("InterviewSession", InterviewSessionSchema);
