import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { Workspace } from "@/models/Workspace";
import { WorkspaceMembership } from "@/models/WorkspaceMembership";
import { OrganizationProject } from "@/models/OrganizationProject";
import { TeamAssignment } from "@/models/TeamAssignment";
import { WeeklyTeamPlan } from "@/models/WeeklyTeamPlan";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";

function validId(id, label) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`${label} not found.`, 404); }
async function businessWorkspace(actor, workspaceId, capability = workspaceCapabilities.viewWorkspace) {
  validId(workspaceId, "Workspace");
  const access = await requireWorkspaceCapability(actor, workspaceId, capability);
  await connectDb();
  const workspace = await Workspace.findOne({ _id: workspaceId, kind: "business", status: "active" }).select("organization").lean();
  if (!workspace?.organization) throw new AppError("Business workspace not found.", 404);
  return { ...workspace, ...access };
}
function canSeeAll(role) { return ["owner", "admin", "team_lead"].includes(role); }

export async function listProjects(actor, workspaceId) {
  const access = await businessWorkspace(actor, workspaceId);
  const query = { workspace: workspaceId };
  if (!canSeeAll(access.membershipRole)) query.$or = [{ createdBy: actor }, { memberIds: actor }];
  return OrganizationProject.find(query).sort({ dueAt: 1, updatedAt: -1 }).lean();
}
export async function createProject(actor, workspaceId, data) {
  const workspace = await businessWorkspace(actor, workspaceId, workspaceCapabilities.manageExecution);
  if (!data?.name?.trim()) throw new AppError("Project name is required.", 422);
  const memberIds = Array.isArray(data.memberIds) ? data.memberIds.filter((id) => mongoose.Types.ObjectId.isValid(id)) : [];
  if (memberIds.length) {
    const count = await WorkspaceMembership.countDocuments({ workspace: workspaceId, user: { $in: memberIds }, status: "active" });
    if (count !== memberIds.length) throw new AppError("Every project member must be active in this workspace.", 422);
  }
  return OrganizationProject.create({ ...data, workspace: workspaceId, organization: workspace.organization, createdBy: actor, memberIds });
}
export async function updateProject(actor, workspaceId, id, data) {
  await businessWorkspace(actor, workspaceId, workspaceCapabilities.manageExecution);
  validId(id, "Project");
  const patch = { ...data };
  delete patch.organization; delete patch.workspace; delete patch.createdBy;
  const item = await OrganizationProject.findOneAndUpdate({ _id: id, workspace: workspaceId }, { $set: patch }, { new: true, runValidators: true });
  if (!item) throw new AppError("Project not found.", 404);
  return item;
}

export async function listAssignments(actor, workspaceId, assignee) {
  const access = await businessWorkspace(actor, workspaceId);
  const query = { workspace: workspaceId };
  if (assignee && mongoose.Types.ObjectId.isValid(assignee)) query.assignee = assignee;
  if (!canSeeAll(access.membershipRole)) query.assignee = actor;
  return TeamAssignment.find(query).sort({ dueAt: 1, createdAt: -1 }).lean();
}
export async function createAssignment(actor, workspaceId, data) {
  await businessWorkspace(actor, workspaceId, workspaceCapabilities.manageExecution);
  if (!mongoose.Types.ObjectId.isValid(data?.assignee) || !data?.title?.trim()) throw new AppError("Assignee and title are required.", 422);
  await connectDb();
  const member = await WorkspaceMembership.exists({ workspace: workspaceId, user: data.assignee, status: "active" });
  if (!member) throw new AppError("Assignee is not an active workspace member.", 422);
  return TeamAssignment.create({ ...data, workspace: workspaceId, assignedBy: actor });
}
export async function respondToAssignment(actor, workspaceId, id, data) {
  await businessWorkspace(actor, workspaceId);
  validId(id, "Assignment"); await connectDb();
  const item = await TeamAssignment.findOneAndUpdate({ _id: id, workspace: workspaceId, assignee: actor }, { $set: { status: data.status, declineReason: data.declineReason || "" } }, { new: true, runValidators: true });
  if (!item) throw new AppError("Assignment not found.", 404);
  return item;
}

export async function listWeeklyPlans(actor, workspaceId) { await businessWorkspace(actor, workspaceId); return WeeklyTeamPlan.find({ workspace: workspaceId }).sort({ weekStart: -1, version: -1 }).lean(); }
export async function createWeeklyPlan(actor, workspaceId, data) {
  await businessWorkspace(actor, workspaceId, workspaceCapabilities.manageExecution);
  if (!data?.weekStart) throw new AppError("Week start is required.", 422);
  await connectDb();
  const latest = await WeeklyTeamPlan.findOne({ workspace: workspaceId, weekStart: new Date(data.weekStart) }).sort({ version: -1 }).lean();
  const assignmentIds = Array.isArray(data.assignmentIds) ? data.assignmentIds.filter((id) => mongoose.Types.ObjectId.isValid(id)) : [];
  const count = assignmentIds.length ? await TeamAssignment.countDocuments({ _id: { $in: assignmentIds }, workspace: workspaceId }) : 0;
  if (count !== assignmentIds.length) throw new AppError("Weekly plan contains an assignment outside this workspace.", 422);
  return WeeklyTeamPlan.create({ ...data, workspace: workspaceId, createdBy: actor, assignmentIds, version: (latest?.version || 0) + 1 });
}
