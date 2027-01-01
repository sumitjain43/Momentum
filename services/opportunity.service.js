import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { Opportunity } from "@/models/Opportunity";

function validId(id) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Opportunity not found.", 404); }

export async function listOpportunities(user, filters = {}) {
  await connectDb();
  const query = { user, isDeleted: false };
  if (filters.stage) query.stage = filters.stage;
  if (filters.kind) query.kind = filters.kind;
  return Opportunity.find(query).sort({ deadline: 1, updatedAt: -1 }).lean();
}

export async function createOpportunity(user, data) {
  if (!data?.role?.trim()) throw new AppError("Opportunity role is required.", 422);
  await connectDb();
  return Opportunity.create({ user, ...data });
}

export async function updateOpportunity(user, id, data) {
  validId(id); await connectDb();
  const item = await Opportunity.findOneAndUpdate({ _id: id, user, isDeleted: false }, { $set: data }, { new: true, runValidators: true });
  if (!item) throw new AppError("Opportunity not found.", 404);
  return item;
}

export async function deleteOpportunity(user, id) {
  validId(id); await connectDb();
  const item = await Opportunity.findOneAndUpdate({ _id: id, user, isDeleted: false }, { $set: { isDeleted: true, deletedAt: new Date() } }, { new: true });
  if (!item) throw new AppError("Opportunity not found.", 404);
  return item;
}
