import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { ClientEngagement } from "@/models/ClientEngagement";

function validId(id) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Engagement not found.", 404); }
export async function listEngagements(user) { await connectDb(); return ClientEngagement.find({ user }).sort({ endAt: 1, updatedAt: -1 }).lean(); }
export async function createEngagement(user, data) { if (!data?.clientName?.trim() || !data?.projectName?.trim()) throw new AppError("Client name and project name are required.", 422); await connectDb(); return ClientEngagement.create({ user, ...data }); }
export async function updateEngagement(user, id, data) { validId(id); await connectDb(); const item = await ClientEngagement.findOneAndUpdate({ _id: id, user }, { $set: data }, { new: true, runValidators: true }); if (!item) throw new AppError("Engagement not found.", 404); return item; }
export async function archiveEngagement(user, id) { return updateEngagement(user, id, { status: "archived" }); }
