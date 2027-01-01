import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { OrganizationProject } from "@/models/OrganizationProject";
import { User } from "@/models/User";
import { WorkspaceMembership } from "@/models/WorkspaceMembership";
import { BusinessAvailability } from "@/models/BusinessAvailability";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";

function validId(id, label) {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`${label} not found.`, 404);
}

export async function revokeBusinessMember(actor, workspaceId, userId) {
  validId(workspaceId, "Workspace");
  validId(userId, "Member");
  const access = await requireWorkspaceCapability(actor, workspaceId, workspaceCapabilities.manageMembers);
  if (access.workspaceKind !== "business") throw new AppError("Business workspace not found.", 404);
  if (String(actor) === String(userId)) throw new AppError("Use an ownership transfer before leaving this workspace.", 409);
  await connectDb();
  const membership = await WorkspaceMembership.findOne({ workspace: workspaceId, user: userId, status: "active" }).select("role").lean();
  if (!membership) throw new AppError("Active workspace member not found.", 404);
  if (membership.role === "owner") throw new AppError("The workspace owner cannot be revoked.", 409);

  const [revoked, projects] = await Promise.all([
    WorkspaceMembership.findOneAndUpdate(
      { workspace: workspaceId, user: userId, status: "active" },
      { $set: { status: "revoked", revokedAt: new Date(), revokedBy: actor } },
      { new: true }
    ).select("workspace user role status revokedAt").lean(),
    OrganizationProject.updateMany({ workspace: workspaceId }, { $pull: { memberIds: userId } }),
    User.updateOne({ _id: userId, defaultWorkspace: workspaceId }, { $set: { defaultWorkspace: null } })
  ]);
  await BusinessAvailability.deleteOne({ workspace: workspaceId, user: userId });
  return { membership: revoked, removedFromProjectCount: projects.modifiedCount || 0, availabilityPurged: true };
}
