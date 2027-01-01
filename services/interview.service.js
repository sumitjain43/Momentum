import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { InterviewSession } from "@/models/InterviewSession";

function validId(id) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Interview session not found.", 404); }

export async function listInterviewSessions(user) { await connectDb(); return InterviewSession.find({ user }).sort({ updatedAt: -1 }).lean(); }

export async function createInterviewSession(user, data) {
  if (!data?.role?.trim()) throw new AppError("Interview role is required.", 422);
  await connectDb();
  return InterviewSession.create({ user, role: data.role, seniority: data.seniority || "entry", mode: data.mode || "text", questions: data.questions || [], status: "active" });
}

export async function updateInterviewSession(user, id, data) {
  validId(id); await connectDb();
  const item = await InterviewSession.findOneAndUpdate({ _id: id, user, status: { $ne: "archived" } }, { $set: data }, { new: true, runValidators: true });
  if (!item) throw new AppError("Interview session not found.", 404);
  return item;
}

export async function archiveInterviewSession(user, id) { return updateInterviewSession(user, id, { status: "archived" }); }
