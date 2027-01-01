import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { LearningPath } from "@/models/LearningPath";

function validId(id) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Learning path not found.", 404); }
export async function listLearningPaths(user) { await connectDb(); return LearningPath.find({ user }).sort({ updatedAt: -1 }).lean(); }
export async function createLearningPath(user, data) { if (!data?.objective?.trim()) throw new AppError("Learning objective is required.", 422); await connectDb(); return LearningPath.create({ user, objective: data.objective, timelineWeeks: data.timelineWeeks, topics: data.topics || [], cards: data.cards || [], status: data.status || "draft" }); }
export async function updateLearningPath(user, id, data) { validId(id); await connectDb(); const item = await LearningPath.findOneAndUpdate({ _id: id, user }, { $set: data }, { new: true, runValidators: true }); if (!item) throw new AppError("Learning path not found.", 404); return item; }
export async function archiveLearningPath(user, id) { return updateLearningPath(user, id, { status: "archived" }); }
