import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { ResumeDraft } from "@/models/ResumeDraft";

function validId(id) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Resume draft not found.", 404); }

export async function listResumeDrafts(user) { await connectDb(); return ResumeDraft.find({ user }).sort({ updatedAt: -1 }).lean(); }

export async function createResumeDraft(user, data) {
  if (!data?.title?.trim()) throw new AppError("Draft title is required.", 422);
  if (!Array.isArray(data.facts) || data.facts.length === 0) throw new AppError("At least one user-provided fact is required.", 422);
  await connectDb();
  return ResumeDraft.create({ user, title: data.title, targetRole: data.targetRole, facts: data.facts, bullets: data.bullets || [], portfolioPlan: data.portfolioPlan || [] });
}

export async function updateResumeDraft(user, id, data) {
  validId(id); await connectDb();
  const item = await ResumeDraft.findOneAndUpdate({ _id: id, user }, { $set: data }, { new: true, runValidators: true });
  if (!item) throw new AppError("Resume draft not found.", 404);
  return item;
}

export async function archiveResumeDraft(user, id) { return updateResumeDraft(user, id, { status: "archived" }); }
