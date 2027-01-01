import mongoose from "mongoose";

import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { WorkspaceInvitation } from "@/models/WorkspaceInvitation";
import { WorkspaceMembership } from "@/models/WorkspaceMembership";
import { User } from "@/models/User";
import { createInvitationToken, hashInvitationToken, invitationIsUsable } from "@/lib/workspace-invitations.mjs";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";

const allowedRoles = new Set(["admin", "team_lead", "member", "guest"]);

function validId(value, label) {
  if (!mongoose.Types.ObjectId.isValid(value)) throw new AppError(`${label} not found.`, 404);
  return value;
}

export async function createWorkspaceInvitation(actorId, workspaceId, { email, role = "member", expiresInHours = 72 }) {
  validId(workspaceId, "Workspace");
  await requireWorkspaceCapability(actorId, workspaceId, workspaceCapabilities.manageMembers);
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new AppError("A valid email is required.", 422);
  if (!allowedRoles.has(role)) throw new AppError("Invalid invitation role.", 422);
  const hours = Number(expiresInHours);
  if (!Number.isFinite(hours) || hours <= 0 || hours > 168) throw new AppError("Invitation expiry must be between 1 and 168 hours.", 422);

  await connectDb();
  const existingMember = await User.findOne({ email: normalizedEmail }).select("_id").lean();
  if (existingMember && await WorkspaceMembership.exists({ workspace: workspaceId, user: existingMember._id, status: { $in: ["active", "invited"] } })) {
    throw new AppError("This user is already a workspace member.", 409);
  }
  const pending = await WorkspaceInvitation.findOne({ workspace: workspaceId, email: normalizedEmail, status: "pending" }).lean();
  if (pending && new Date(pending.expiresAt) > new Date()) throw new AppError("A pending invitation already exists for this email.", 409);

  const { token, tokenHash } = createInvitationToken();
  const invitation = await WorkspaceInvitation.create({
    workspace: workspaceId,
    email: normalizedEmail,
    role,
    tokenHash,
    invitedBy: actorId,
    expiresAt: new Date(Date.now() + hours * 60 * 60 * 1000)
  });
  return { invitation: invitation.toObject(), token };
}

export async function listWorkspaceInvitations(actorId, workspaceId) {
  validId(workspaceId, "Workspace");
  await requireWorkspaceCapability(actorId, workspaceId, workspaceCapabilities.manageMembers);
  await connectDb();
  return WorkspaceInvitation.find({ workspace: workspaceId }).sort({ createdAt: -1 }).select("-tokenHash").lean();
}

export async function revokeWorkspaceInvitation(actorId, workspaceId, invitationId) {
  validId(workspaceId, "Workspace");
  validId(invitationId, "Invitation");
  await requireWorkspaceCapability(actorId, workspaceId, workspaceCapabilities.manageMembers);
  await connectDb();
  const invitation = await WorkspaceInvitation.findOneAndUpdate(
    { _id: invitationId, workspace: workspaceId, status: "pending" },
    { $set: { status: "revoked", revokedAt: new Date() } },
    { new: true }
  ).select("-tokenHash").lean();
  if (!invitation) throw new AppError("Pending invitation not found.", 404);
  return invitation;
}

export async function acceptWorkspaceInvitation(userId, rawToken) {
  const token = String(rawToken || "");
  if (!/^[a-f\d]{64}$/.test(token)) throw new AppError("Invitation is invalid or expired.", 400);
  await connectDb();
  const invitation = await WorkspaceInvitation.findOne({ tokenHash: hashInvitationToken(token) }).select("+tokenHash");
  if (!invitation || !invitationIsUsable(invitation)) throw new AppError("Invitation is invalid or expired.", 400);
  const user = await User.findById(userId).select("email").lean();
  if (!user || user.email.toLowerCase() !== invitation.email) throw new AppError("This invitation belongs to a different email address.", 403);
  const membership = await WorkspaceMembership.findOneAndUpdate(
    { workspace: invitation.workspace, user: userId },
    { $set: { role: invitation.role, status: "active", joinedAt: new Date() }, $setOnInsert: { workspace: invitation.workspace, user: userId } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  );
  invitation.status = "accepted";
  invitation.acceptedAt = new Date();
  await invitation.save();
  return membership;
}
