import mongoose from "mongoose";

import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { Organization } from "@/models/Organization";
import { Workspace } from "@/models/Workspace";
import { WorkspaceMembership } from "@/models/WorkspaceMembership";
import { hasWorkspaceCapability, workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";

const organizationCapabilities = new Set([
  workspaceCapabilities.manageMembers,
  workspaceCapabilities.manageBilling
]);

export async function requireWorkspaceCapability(userId, workspaceId, capability) {
  if (!mongoose.Types.ObjectId.isValid(userId)) throw new AppError("Unauthorized.", 401);
  if (!mongoose.Types.ObjectId.isValid(workspaceId)) throw new AppError("Workspace not found.", 404);

  await connectDb();

  const membership = await WorkspaceMembership.findOne({
    workspace: workspaceId,
    user: userId,
    status: "active"
  }).select("role status").lean();
  if (!membership) throw new AppError("Workspace not found.", 404);

  const workspace = await Workspace.findOne({ _id: workspaceId, status: "active" })
    .select("_id kind personalOwner organization")
    .lean();
  if (!workspace) throw new AppError("Workspace not found.", 404);
  if (workspace.kind !== "personal" && workspace.kind !== "business") {
    throw new AppError("Workspace not found.", 404);
  }

  if (workspace.kind === "personal" && String(workspace.personalOwner) !== String(userId)) {
    throw new AppError("Workspace not found.", 404);
  }

  if (workspace.kind === "business") {
    const organization = await Organization.exists({ _id: workspace.organization, status: "active" });
    if (!organization) throw new AppError("Workspace not found.", 404);
  }

  if (organizationCapabilities.has(capability) && workspace.kind !== "business") {
    throw new AppError("Workspace action not permitted.", 403);
  }
  if (!hasWorkspaceCapability(membership, capability)) {
    throw new AppError("Workspace action not permitted.", 403);
  }

  return {
    workspaceId: String(workspace._id),
    workspaceKind: workspace.kind,
    membershipRole: membership.role
  };
}
