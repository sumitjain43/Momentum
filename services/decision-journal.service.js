import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { DecisionJournalEntry } from "@/models/DecisionJournalEntry";
import { authorizeBusinessWorkspace } from "@/services/business-workspace.service";
import { canFinalizeDecision, normalizeDecisionDraft } from "@/lib/decision-journal.mjs";

function validId(id, label = "Decision") { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`${label} not found.`, 404); }

export async function listDecisions(actor, workspaceId) {
  await authorizeBusinessWorkspace(actor, workspaceId); await connectDb();
  return DecisionJournalEntry.aggregate([
    { $match: { workspace: new mongoose.Types.ObjectId(workspaceId), status: { $ne: "superseded" } } },
    { $sort: { version: -1, createdAt: -1 } },
    { $group: { _id: "$journalId", item: { $first: "$$ROOT" } } },
    { $replaceRoot: { newRoot: "$item" } },
    { $sort: { updatedAt: -1 } }
  ]);
}

export async function createDecision(actor, workspaceId, input) {
  const workspace = await authorizeBusinessWorkspace(actor, workspaceId);
  let draft; try { draft = normalizeDecisionDraft(input); } catch (error) { throw new AppError(error.message, 422); }
  await connectDb();
  const journalId = new mongoose.Types.ObjectId();
  const final = input?.status === "final";
  if (final && !canFinalizeDecision(draft)) throw new AppError("A final decision requires decision and rationale.", 422);
  return DecisionJournalEntry.create({ workspace: workspaceId, organization: workspace.organization, journalId, version: 1, createdBy: actor, ...draft, status: final ? "final" : "draft", ...(final ? { finalizedBy: actor, finalizedAt: new Date() } : {}) });
}

export async function reviseDecision(actor, workspaceId, id, input) {
  await authorizeBusinessWorkspace(actor, workspaceId); validId(id); await connectDb();
  const current = await DecisionJournalEntry.findOne({ _id: id, workspace: workspaceId }).lean();
  if (!current) throw new AppError("Decision not found.", 404);
  let draft; try { draft = normalizeDecisionDraft({ ...current, ...input }); } catch (error) { throw new AppError(error.message, 422); }
  const final = input?.status === "final" || current.status === "final";
  if (final && !canFinalizeDecision(draft)) throw new AppError("A final decision requires decision and rationale.", 422);
  await DecisionJournalEntry.updateOne({ _id: id }, { $set: { status: "superseded" } });
  return DecisionJournalEntry.create({ workspace: workspaceId, organization: current.organization, journalId: current.journalId, version: current.version + 1, createdBy: actor, supersedes: current._id, ...draft, status: final ? "final" : "draft", ...(final ? { finalizedBy: actor, finalizedAt: new Date() } : {}) });
}
