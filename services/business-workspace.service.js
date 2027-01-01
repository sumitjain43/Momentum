import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { Organization } from "@/models/Organization";
import { Workspace } from "@/models/Workspace";
import { WorkspaceMembership } from "@/models/WorkspaceMembership";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";

export async function authorizeBusinessWorkspace(actor, workspaceId, capability = workspaceCapabilities.manageSettings) {
  if (!mongoose.Types.ObjectId.isValid(workspaceId)) throw new AppError("Workspace not found.", 404);
  await requireWorkspaceCapability(actor, workspaceId, capability);
  await connectDb();
  const workspace = await Workspace.findOne({ _id: workspaceId, kind: "business", status: "active" })
    .select("_id organization")
    .lean();
  if (!workspace?.organization) throw new AppError("Business workspace not found.", 404);
  const organization = await Organization.exists({ _id: workspace.organization, status: "active" });
  if (!organization) throw new AppError("Business workspace not found.", 404);
  return workspace;
}

export async function authorizeBusinessMember(actor, workspaceId) {
  if (!mongoose.Types.ObjectId.isValid(workspaceId)) throw new AppError("Workspace not found.", 404);
  await connectDb();
  const [workspace, membership] = await Promise.all([
    Workspace.findOne({ _id: workspaceId, kind: "business", status: "active" }).select("_id organization").lean(),
    WorkspaceMembership.findOne({ workspace: workspaceId, user: actor, status: "active" }).select("role").lean()
  ]);
  if (!workspace?.organization || !membership || !(await Organization.exists({ _id: workspace.organization, status: "active" }))) throw new AppError("Business workspace not found.", 404);
  return workspace;
}
