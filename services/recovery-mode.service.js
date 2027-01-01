import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { Task } from "@/models/Task";
import { RecoveryProposal } from "@/models/RecoveryProposal";
import { buildRecoveryActions } from "@/lib/recovery-mode.mjs";

export async function createRecoveryProposal(user, capacityMinutes = 60) {
  await connectDb();
  const tasks = await Task.find({ user, isDeleted: false, status: { $nin: ["completed", "archived"] }, deadline: { $lt: new Date() } }).sort({ deadline: 1 }).limit(50).lean();
  const actions = buildRecoveryActions(tasks, capacityMinutes);
  return RecoveryProposal.create({ user, capacityMinutes, actions, taskSnapshots: tasks.map((task) => ({ task: task._id, updatedAt: task.updatedAt })), expiresAt: new Date(Date.now() + 30 * 60 * 1000) });
}

export async function approveRecoveryProposal(user, proposalId) {
  await connectDb();
  const proposal = await RecoveryProposal.findOne({ _id: proposalId, user, status: "proposed", expiresAt: { $gt: new Date() } });
  if (!proposal) throw new AppError("Recovery proposal is missing, expired, or already handled.", 409);
  const ids = proposal.taskSnapshots.map((item) => item.task);
  const current = await Task.find({ _id: { $in: ids }, user }).select("_id updatedAt").lean();
  if (current.some((task) => String(proposal.taskSnapshots.find((item) => String(item.task) === String(task._id))?.updatedAt) !== String(task.updatedAt))) {
    proposal.status = "stale"; await proposal.save(); throw new AppError("Recovery proposal is stale; recalculate it.", 409);
  }
  const beforeSnapshots = await Task.find({ _id: { $in: ids }, user }).select("_id deadline isDeleted deletedAt status completionPercentage completedAt").lean();
  for (const action of proposal.actions) {
    if (action.action === "drop") await Task.updateOne({ _id: action.task, user }, { $set: { isDeleted: true, deletedAt: new Date() } });
    else if (action.newDeadline) await Task.updateOne({ _id: action.task, user }, { $set: { deadline: action.newDeadline } });
  }
  const appliedTasks = await Task.find({ _id: { $in: ids }, user }).select("_id updatedAt").lean();
  proposal.appliedSnapshots = beforeSnapshots.map((task) => ({ task: task._id, deadline: task.deadline, isDeleted: task.isDeleted, deletedAt: task.deletedAt, status: task.status, completionPercentage: task.completionPercentage, completedAt: task.completedAt, appliedUpdatedAt: appliedTasks.find((item) => String(item._id) === String(task._id))?.updatedAt }));
  proposal.undoExpiresAt = new Date(Date.now() + 30 * 60 * 1000);
  proposal.status = "approved";
  await proposal.save();
  return proposal;
}

export async function undoRecoveryProposal(user, proposalId) {
  await connectDb();
  const proposal = await RecoveryProposal.findOne({ _id: proposalId, user, status: "approved" });
  if (!proposal) throw new AppError("Only an approved recovery proposal can be undone.", 409);
  if (proposal.undoneAt || !proposal.undoExpiresAt || proposal.undoExpiresAt <= new Date()) throw new AppError("Recovery undo has expired.", 409);
  const ids = proposal.appliedSnapshots.map((item) => item.task);
  const current = await Task.find({ _id: { $in: ids }, user }).select("_id updatedAt").lean();
  if (current.length !== ids.length || current.some((task) => String(proposal.appliedSnapshots.find((item) => String(item.task) === String(task._id))?.appliedUpdatedAt) !== String(task.updatedAt))) {
    throw new AppError("Recovery changes were edited after approval; undo was stopped to protect newer work.", 409);
  }
  for (const snapshot of proposal.appliedSnapshots) {
    await Task.updateOne({ _id: snapshot.task, user }, { $set: { deadline: snapshot.deadline || null, isDeleted: Boolean(snapshot.isDeleted), deletedAt: snapshot.deletedAt || null, status: snapshot.status, completionPercentage: snapshot.completionPercentage, completedAt: snapshot.completedAt || null } });
  }
  proposal.undoneAt = new Date();
  await proposal.save();
  return proposal;
}
