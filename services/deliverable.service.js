import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { DeliverableArtifact } from "@/models/DeliverableArtifact";
import { Task } from "@/models/Task";

function validId(id) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Deliverable not found.", 404); }
function normalize(input = {}) {
  const title = String(input.title || "").trim(); const body = String(input.body || "").trim();
  if (!title || !body) throw new AppError("Deliverable title and body are required.", 422);
  if (!["document", "report", "agenda", "proposal", "presentation", "spreadsheet"].includes(input.type)) throw new AppError("Unsupported deliverable type.", 422);
  return { title, body, type: input.type, sources: Array.isArray(input.sources) ? input.sources.slice(0, 100) : [], task: input.task || null, workspace: input.workspace || null };
}

export async function listDeliverables(user, query = {}) { await connectDb(); return DeliverableArtifact.find({ user, ...(query.task ? { task: query.task } : {}), status: { $ne: "archived" } }).sort({ updatedAt: -1 }).lean(); }
export async function createDeliverable(user, input) {
  const data = normalize(input); await connectDb();
  if (data.task && !(await Task.exists({ _id: data.task, user, isDeleted: false }))) throw new AppError("Task not found.", 404);
  return DeliverableArtifact.create({ user, ...data });
}
export async function reviseDeliverable(user, id, input) {
  validId(id); await connectDb();
  const current = await DeliverableArtifact.findOne({ _id: id, user }); if (!current) throw new AppError("Deliverable not found.", 404);
  const data = normalize({ ...current.toObject(), ...input });
  current.title = data.title; current.body = data.body; current.type = data.type; current.sources = data.sources; current.version += 1; current.status = "draft"; current.reviewer = null; current.reviewedAt = null; await current.save(); return current;
}
export async function approveDeliverable(user, id) { validId(id); await connectDb(); const item = await DeliverableArtifact.findOneAndUpdate({ _id: id, user, status: { $in: ["draft", "review"] } }, { $set: { status: "approved", reviewer: user, reviewedAt: new Date() } }, { new: true }); if (!item) throw new AppError("Only an owned draft can be approved.", 409); return item; }
export async function exportDeliverable(user, id) { validId(id); await connectDb(); const item = await DeliverableArtifact.findOneAndUpdate({ _id: id, user, status: { $ne: "archived" } }, { $inc: { exportCount: 1 } }, { new: true }).lean(); if (!item) throw new AppError("Deliverable not found.", 404); return { filename: `${item.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase() || "deliverable"}.txt`, mimeType: "text/plain", content: `# ${item.title}\n\n${item.body}\n\nSources:\n${item.sources.map((source) => `- ${source.label || source.ref || "source"}: ${source.ref || ""}`).join("\n")}` }; }
