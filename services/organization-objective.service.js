import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { OrganizationObjective } from "@/models/OrganizationObjective";
import { Workspace } from "@/models/Workspace";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";

function validId(id, label = "Objective") { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`${label} not found.`, 404); }

async function businessWorkspace(actor, workspaceId, capability = workspaceCapabilities.viewWorkspace) {
  validId(workspaceId, "Workspace");
  const access = await requireWorkspaceCapability(actor, workspaceId, capability);
  await connectDb();
  const workspace = await Workspace.findOne({ _id: workspaceId, kind: "business", status: "active" }).select("organization").lean();
  if (!workspace?.organization) throw new AppError("Business workspace not found.", 404);
  return { ...workspace, ...access };
}

export async function listObjectives(actor, workspaceId) { const workspace = await businessWorkspace(actor, workspaceId); return OrganizationObjective.find({ workspace: workspaceId, organization: workspace.organization }).sort({ updatedAt: -1 }).lean(); }
export async function createObjective(actor, workspaceId, data) { const workspace = await businessWorkspace(actor, workspaceId, workspaceCapabilities.manageExecution); if (!data?.title?.trim()) throw new AppError("Objective title is required.", 422); return OrganizationObjective.create({ ...data, workspace: workspaceId, organization: workspace.organization, createdBy: actor }); }
export async function updateObjective(actor, workspaceId, id, data) { await businessWorkspace(actor, workspaceId, workspaceCapabilities.manageExecution); validId(id); await connectDb(); const patch = { ...data }; delete patch.workspace; delete patch.organization; delete patch.createdBy; const item = await OrganizationObjective.findOneAndUpdate({ _id: id, workspace: workspaceId }, { $set: patch }, { new: true, runValidators: true }); if (!item) throw new AppError("Objective not found.", 404); return item; }
