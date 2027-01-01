import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { ActionProposal } from "@/models/ActionProposal";
import { CalendarEvent } from "@/models/CalendarEvent";
import { Task } from "@/models/Task";
import { validateActionDraft, proposalIsExpired, allowedTaskFields } from "@/lib/action-proposals.mjs";
import { recordAuditEvent } from "@/services/audit-event.service";
import { assertAIDailyBudget } from "@/services/entitlement.service";

const ACTION_POLICY_VERSION = "action-policy.v1";

function validId(id, label) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`${label} not found.`, 404); }
function versionToken(item) { return item ? new Date(item.updatedAt).toISOString() : "new"; }
function pick(data, allowed) { return Object.fromEntries(Object.entries(data || {}).filter(([key]) => allowed.has(key))); }
function sameValue(actual, expected) {
  if (actual instanceof Date || expected instanceof Date) return new Date(actual).getTime() === new Date(expected).getTime();
  return actual === expected;
}
function verifiedFields(item, data) { return Object.entries(data).every(([key, value]) => sameValue(item?.[key], value)); }
async function audit(item, action, metadata = {}) {
  try { await recordAuditEvent({ actor: item.user, workspace: item.workspace, action, entityType: "action_proposal", entityId: item._id, metadata }); } catch { /* audit failure must not cause an unsafe duplicate retry */ }
}

export async function createActionProposal(user, input) {
  let draft; try { draft = validateActionDraft(input); } catch (error) { throw new AppError(error.message, 422); }
  await connectDb();
  let target = null;
  if (draft.actionType === "task_update") {
    validId(draft.targetId, "Task");
    target = await Task.findOne({ _id: draft.targetId, user, isDeleted: false }).select("updatedAt title status priority deadline description estimatedDuration workspace").lean();
    if (!target) throw new AppError("Task not found.", 404);
  }
  const expiresAt = new Date(Date.now() + Math.min(24, Math.max(1, Number(input.expiresInHours) || 2)) * 60 * 60 * 1000);
  try {
    const proposal = await ActionProposal.create({ user, workspace: target?.workspace || input.workspace || null, ...draft, approvalPolicyVersion: ACTION_POLICY_VERSION, versionToken: versionToken(target), expiresAt });
    await audit(proposal, "ai.action.drafted", { actionType: proposal.actionType, risk: proposal.risk });
    return proposal;
  } catch (error) {
    if (error.code === 11000) return ActionProposal.findOne({ user, idempotencyKey: draft.idempotencyKey }).lean();
    throw error;
  }
}

async function loadProposal(user, id) {
  validId(id, "Action proposal"); await connectDb();
  const item = await ActionProposal.findOne({ _id: id, user });
  if (!item) throw new AppError("Action proposal not found.", 404);
  return item;
}

export async function listActionProposals(user, { status = "", limit = 50 } = {}) {
  await connectDb();
  const query = { user };
  if (["draft", "approved", "executing", "rejected", "revoked", "expired", "executed", "failed"].includes(status)) query.status = status;
  return ActionProposal.find(query).sort({ createdAt: -1 }).limit(Math.min(100, Math.max(1, Number(limit) || 50))).lean();
}

export async function decideActionProposal(user, id, decision) {
  const item = await loadProposal(user, id);
  if (!["approve", "reject"].includes(decision)) throw new AppError("Invalid action decision.", 422);
  const now = new Date();
  if (proposalIsExpired(item, now)) {
    await ActionProposal.updateOne({ _id: item._id, user, status: "draft" }, { $set: { status: "expired" } });
    throw new AppError("Action proposal expired.", 409);
  }
  const update = decision === "approve"
    ? { $set: { status: "approved", approvedBy: user, approvedAt: now, approvedDiff: item.diff, approvalPolicyVersion: ACTION_POLICY_VERSION } }
    : { $set: { status: "rejected", approvedBy: user } };
  const updated = await ActionProposal.findOneAndUpdate({ _id: item._id, user, status: "draft", expiresAt: { $gt: now } }, update, { new: true });
  if (!updated) throw new AppError("This proposal was already reviewed. Refresh the Action Center.", 409);
  await audit(updated, decision === "approve" ? "ai.action.approved" : "ai.action.rejected", { approvalPolicyVersion: ACTION_POLICY_VERSION });
  return updated;
}

export async function revokeActionProposal(user, id) {
  const item = await loadProposal(user, id);
  if (!["draft", "approved"].includes(item.status)) throw new AppError("Only pending proposals can be revoked.", 409);
  const revoked = await ActionProposal.findOneAndUpdate({ _id: item._id, user, status: item.status }, { $set: { status: "revoked" } }, { new: true });
  if (!revoked) throw new AppError("This proposal changed before it could be revoked.", 409);
  await audit(revoked, "ai.action.revoked");
  return revoked;
}

async function markFailed(item, error, outcome = "failed", verification = null, compensation = null) {
  item.status = "failed";
  item.executionOutcome = outcome;
  item.verification = verification;
  item.compensation = compensation;
  item.error = String(error?.message || error).slice(0, 2000);
  await item.save();
  await audit(item, "ai.action.failed", { outcome, error: item.error });
}

export async function executeActionProposal(user, id) {
  const loaded = await loadProposal(user, id);
  if (loaded.status === "executed") return { proposal: loaded, replayed: true };
  if (loaded.status === "executing") throw new AppError("Action proposal execution is already in progress. Refresh before retrying.", 409);
  if (loaded.status !== "approved") throw new AppError("Only approved proposals can execute.", 409);
  await assertAIDailyBudget(user, loaded.workspace || null);
  const now = new Date();
  if (proposalIsExpired(loaded, now)) {
    await ActionProposal.updateOne({ _id: loaded._id, user, status: "approved" }, { $set: { status: "expired" } });
    throw new AppError("Action proposal expired.", 409);
  }
  const item = await ActionProposal.findOneAndUpdate(
    { _id: loaded._id, user, status: "approved", expiresAt: { $gt: now } },
    { $set: { status: "executing", executionStartedAt: now }, $inc: { executionAttempt: 1 } },
    { new: true }
  );
  if (!item) throw new AppError("Action proposal was claimed by another execution or is no longer valid.", 409);

  const data = item.approvedDiff || item.diff || item.actionData;
  let result = null;
  let before = null;
  let mutationStarted = false;
  try {
    if (item.actionType === "task_create") {
      const taskData = pick(data, allowedTaskFields);
      result = await Task.create({ user, workspace: item.workspace, ...taskData });
      mutationStarted = true;
      const verified = await Task.findOne({ _id: result._id, user, isDeleted: false }).lean();
      if (!verified || !verifiedFields(verified, taskData)) throw new AppError("Created task could not be verified after write.", 503);
      item.result = { id: String(result._id), type: item.actionType };
    } else if (item.actionType === "calendar_event_create") {
      result = await CalendarEvent.create({ user, workspace: item.workspace, ...data });
      mutationStarted = true;
      const verified = await CalendarEvent.findOne({ _id: result._id, user, isDeleted: false }).lean();
      if (!verified || !verifiedFields(verified, data)) throw new AppError("Created calendar event could not be verified after write.", 503);
      item.result = { id: String(result._id), type: item.actionType };
    } else {
      const target = await Task.findOne({ _id: item.targetId, user, isDeleted: false }).select("updatedAt title status priority deadline description estimatedDuration workspace").lean();
      if (!target) throw new AppError("Target task no longer exists.", 409);
      if (versionToken(target) !== item.versionToken) throw new AppError("Target changed since review. Create a new proposal.", 409);
      before = pick(target, allowedTaskFields);
      const taskData = pick(data, allowedTaskFields);
      result = await Task.findOneAndUpdate({ _id: item.targetId, user, isDeleted: false, updatedAt: target.updatedAt }, { $set: taskData }, { new: true, runValidators: true }).lean();
      if (!result) throw new AppError("Target changed during execution. Retry with a new proposal.", 409);
      mutationStarted = true;
      const verified = await Task.findOne({ _id: item.targetId, user, isDeleted: false }).lean();
      if (!verified || !verifiedFields(verified, taskData)) throw new AppError("Updated task could not be verified after write.", 503);
      item.result = { id: String(result._id), type: item.actionType };
    }
    item.status = "executed";
    item.executionOutcome = "verified";
    item.verification = { checkedAt: new Date(), fields: Object.keys(data) };
    item.executedAt = new Date();
    await item.save();
    await audit(item, "ai.action.executed", { outcome: "verified", attempt: item.executionAttempt });
    return { proposal: item, result, replayed: false };
  } catch (error) {
    if (error.statusCode === 409 && !mutationStarted) {
      item.status = "approved";
      await item.save();
      throw error;
    }
    let compensation = null;
    if (mutationStarted && item.actionType === "task_update" && before) {
      const current = await Task.findOne({ _id: item.targetId, user, isDeleted: false }).select("updatedAt").lean();
      if (current) {
        const restored = await Task.findOneAndUpdate({ _id: item.targetId, user, isDeleted: false, updatedAt: current.updatedAt }, { $set: before }, { new: true, runValidators: true }).lean();
        compensation = { attempted: true, applied: Boolean(restored), reason: restored ? "verified write compensation" : "target changed before compensation" };
      }
    }
    await markFailed(item, error, mutationStarted ? "partial" : "failed", { checkedAt: new Date(), verified: false }, compensation);
    throw error;
  }
}
