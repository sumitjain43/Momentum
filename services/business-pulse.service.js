import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { Workspace } from "@/models/Workspace";
import { OrganizationProject } from "@/models/OrganizationProject";
import { OrganizationObjective } from "@/models/OrganizationObjective";
import { TeamAssignment } from "@/models/TeamAssignment";
import { WorkBlocker } from "@/models/WorkBlocker";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";

async function businessView(actor, workspaceId) {
  if (!mongoose.Types.ObjectId.isValid(workspaceId)) throw new AppError("Workspace not found.", 404);
  await requireWorkspaceCapability(actor, workspaceId, workspaceCapabilities.viewWorkspace);
  await connectDb();
  const workspace = await Workspace.findOne({ _id: workspaceId, kind: "business", status: "active" }).select("_id organization timezone").lean();
  if (!workspace?.organization) throw new AppError("Business workspace not found.", 404);
  return workspace;
}

export async function getBusinessPulse(actor, workspaceId) {
  await businessView(actor, workspaceId);
  const [projects, objectives, assignments, blockers] = await Promise.all([
    OrganizationProject.aggregate([{ $match: { workspace: new mongoose.Types.ObjectId(workspaceId) } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    OrganizationObjective.aggregate([{ $match: { workspace: new mongoose.Types.ObjectId(workspaceId) } }, { $group: { _id: "$status", count: { $sum: 1 } } }]),
    TeamAssignment.aggregate([{ $match: { workspace: new mongoose.Types.ObjectId(workspaceId) } }, { $group: { _id: "$status", count: { $sum: 1 }, estimatedMinutes: { $sum: "$estimatedMinutes" } } }]),
    WorkBlocker.aggregate([{ $match: { workspace: new mongoose.Types.ObjectId(workspaceId), status: { $in: ["open", "in_progress"] } } }, { $group: { _id: "$severity", count: { $sum: 1 } } }])
  ]);
  const counts = (items) => Object.fromEntries(items.map((item) => [item._id || "unknown", item.count]));
  return {
    workspaceId: String(workspaceId),
    generatedAt: new Date().toISOString(),
    projects: counts(projects),
    objectives: counts(objectives),
    assignments: Object.fromEntries(assignments.map((item) => [item._id || "unknown", { count: item.count, estimatedMinutes: item.estimatedMinutes || 0 }])),
    blockers: counts(blockers),
    privacy: "Aggregate counts only; private assignment descriptions and personal task content are excluded."
  };
}

export async function getPrivateMyDayBridge(actor, workspaceId) {
  await businessView(actor, workspaceId);
  const assignments = await TeamAssignment.find({ workspace: workspaceId, assignee: actor, status: { $nin: ["declined", "completed"] } }).select("_id project title description estimatedMinutes dueAt status").sort({ dueAt: 1, createdAt: 1 }).lean();
  return { workspaceId: String(workspaceId), items: assignments, visibility: "private-to-assignee" };
}
