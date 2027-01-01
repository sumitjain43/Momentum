import mongoose from "mongoose";
import { registerModel, schemaOptions } from "@/models/schema-helpers";

const TopicSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 180 },
  prerequisites: [{ type: String, trim: true, maxlength: 180 }],
  resources: [{ title: { type: String, trim: true, maxlength: 180 }, url: { type: String, trim: true, maxlength: 2000 }, type: { type: String, trim: true, maxlength: 60 } }],
  status: { type: String, enum: ["planned", "in_progress", "completed"], default: "planned" },
  dueAt: { type: Date, default: null },
  nextReviewAt: { type: Date, default: null }
}, { _id: true });

const CardSchema = new mongoose.Schema({
  front: { type: String, required: true, trim: true, maxlength: 1000 },
  back: { type: String, required: true, trim: true, maxlength: 3000 },
  topic: { type: String, trim: true, maxlength: 180 },
  ease: { type: Number, min: 1.3, max: 3, default: 2.5 },
  intervalDays: { type: Number, min: 0, default: 0 },
  nextReviewAt: { type: Date, default: null }
}, { _id: true });

const LearningPathSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  objective: { type: String, required: true, trim: true, maxlength: 300 },
  timelineWeeks: { type: Number, min: 1, max: 520, default: 12 },
  topics: [TopicSchema],
  cards: [CardSchema],
  status: { type: String, enum: ["draft", "active", "completed", "archived"], default: "draft", index: true }
}, schemaOptions());

export const LearningPath = registerModel("LearningPath", LearningPathSchema);
