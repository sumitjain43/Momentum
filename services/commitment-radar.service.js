import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { CommitmentRadarItem } from "@/models/CommitmentRadarItem";
import { authorizeBusinessWorkspace } from "@/services/business-workspace.service";
import { normalizeCommitmentDraft } from "@/lib/commitment-radar.mjs";

function validId(id) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Commitment not found.", 404); }

export async function listCommitments(actor, workspaceId, status = null) {
  await authorizeBusinessWorkspace(actor, workspaceId);
  await connectDb();
  return CommitmentRadarItem.find({ workspace: workspaceId, ...(status ? { status } : {}) }).sort({ dueAt: 1, createdAt: -1 }).lean();
}

export async function createCommitment(actor, workspaceId, input) {
  const workspace = await authorizeBusinessWorkspace(actor, workspaceId);
  let draft;
  try { draft = normalizeCommitmentDraft(input); } catch (error) { throw new AppError(error.message, 422); }
  await connectDb();
  try { return await CommitmentRadarItem.create({ workspace: workspaceId, organization: workspace.organization, createdBy: actor, ...draft }); }
  catch (error) { if (error.code === 11000) throw new AppError("This source commitment is already tracked.", 409); throw error; }
}

export async function updateCommitment(actor, workspaceId, id, input) {
  await authorizeBusinessWorkspace(actor, workspaceId); validId(id); await connectDb();
  const allowed = {};
  for (const key of ["statement", "owner", "dueAt", "confidence", "resolutionNote"]) if (Object.hasOwn(input || {}, key)) allowed[key] = input[key];
  if (input?.status) {
    if (!["draft", "accepted", "dismissed", "resolved"].includes(input.status)) throw new AppError("Invalid commitment status.", 422);
    allowed.status = input.status;
    if (input.status === "accepted") { allowed.approvedBy = actor; allowed.approvedAt = new Date(); }
  }
  const item = await CommitmentRadarItem.findOneAndUpdate({ _id: id, workspace: workspaceId }, { $set: allowed }, { new: true, runValidators: true });
  if (!item) throw new AppError("Commitment not found.", 404);
  return item;
}
