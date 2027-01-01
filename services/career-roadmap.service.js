import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { CareerRoadmap } from "@/models/CareerRoadmap";

function validId(id) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Roadmap not found.", 404); }

export async function listCareerRoadmaps(user) { await connectDb(); return CareerRoadmap.find({ user }).sort({ updatedAt: -1 }).lean(); }

export async function createCareerRoadmap(user, data) {
  if (!data?.targetRole?.trim()) throw new AppError("Target role is required.", 422);
  await connectDb();
  return CareerRoadmap.create({ user, targetRole: data.targetRole, timelineMonths: data.timelineMonths, experienceLevel: data.experienceLevel, learningPreferences: data.learningPreferences || [], sourceFacts: data.sourceFacts || [], skills: data.skills || [], milestones: data.milestones || [], status: data.status || "draft" });
}

export async function updateCareerRoadmap(user, id, data) {
  validId(id); await connectDb();
  const item = await CareerRoadmap.findOneAndUpdate({ _id: id, user }, { $set: data }, { new: true, runValidators: true });
  if (!item) throw new AppError("Roadmap not found.", 404);
  return item;
}

export async function deleteCareerRoadmap(user, id) {
  validId(id); await connectDb();
  const item = await CareerRoadmap.findOneAndUpdate({ _id: id, user }, { $set: { status: "archived" } }, { new: true });
  if (!item) throw new AppError("Roadmap not found.", 404);
  return item;
}
