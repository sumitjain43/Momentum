import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { InboxCapture } from "@/models/InboxCapture";
import { Task } from "@/models/Task";
import { Goal } from "@/models/Goal";
import { Habit } from "@/models/Habit";
import { captureDedupeKey, conversionType } from "@/lib/inbox-conversion.mjs";

function validId(id) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Capture not found.", 404); }
export async function listCaptures(user, status = "inbox") { await connectDb(); return InboxCapture.find({ user, ...(status ? { status } : {}) }).sort({ createdAt: -1 }).lean(); }
export async function createCapture(user, data) { if (!data?.content?.trim()) throw new AppError("Capture content is required.", 422); await connectDb(); const dedupeKey = data.dedupeKey || captureDedupeKey({ user, source: data.source || "manual", title: data.title || "", content: data.content }); try { return await InboxCapture.create({ user, workspace: data.workspace || null, source: data.source || "manual", title: data.title || "", content: data.content, metadata: data.metadata || {}, dedupeKey }); } catch (error) { if (error.code === 11000) return InboxCapture.findOne({ user, dedupeKey }); throw error; } }
export async function updateCapture(user, id, data) { validId(id); await connectDb(); const item = await InboxCapture.findOneAndUpdate({ _id: id, user }, { $set: data }, { new: true, runValidators: true }); if (!item) throw new AppError("Capture not found.", 404); return item; }

export async function convertCapture(user, id, type, input = {}) {
  validId(id); let targetType; try { targetType = conversionType(type); } catch (error) { throw new AppError(error.message, 422); }
  await connectDb(); const capture = await InboxCapture.findOne({ _id: id, user }); if (!capture) throw new AppError("Capture not found.", 404);
  if (capture.status === "converted" && capture.convertedId) return { capture, replayed: true };
  const workspace = capture.workspace || null; const title = String(input.title || capture.title || capture.content.slice(0, 180)).trim();
  let item;
  if (targetType === "task") item = await Task.create({ user, workspace, title, description: capture.content, status: "todo" });
  if (targetType === "goal") item = await Goal.create({ user, workspace, title, description: capture.content, status: "active" });
  if (targetType === "habit") item = await Habit.create({ user, workspace, title, description: capture.content, status: "active" });
  capture.status = "converted"; capture.convertedType = targetType; capture.convertedId = item._id; await capture.save();
  return { capture, item, replayed: false };
}
