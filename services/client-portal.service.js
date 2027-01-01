import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { OrganizationProject } from "@/models/OrganizationProject";
import { ClientPortalShare } from "@/models/ClientPortalShare";
import { DeliverableArtifact } from "@/models/DeliverableArtifact";
import { authorizeBusinessWorkspace } from "@/services/business-workspace.service";
import { createInvitationToken, hashInvitationToken } from "@/lib/workspace-invitations.mjs";

export async function createClientPortalShare(actor, workspaceId, input) {
  await authorizeBusinessWorkspace(actor, workspaceId); await connectDb();
  const project = await OrganizationProject.findOne({ _id: input?.project, workspace: workspaceId }).lean(); if (!project) throw new AppError("Project not found.", 404);
  const clientName = String(input.clientName || "").trim(); const email = String(input.guestEmail || "").trim().toLowerCase();
  if (!clientName || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AppError("Client name and valid guest email are required.", 422);
  const approvedDeliverables = Array.isArray(input.approvedDeliverables) ? input.approvedDeliverables.slice(0, 50) : [];
  if (approvedDeliverables.length && await DeliverableArtifact.countDocuments({ _id: { $in: approvedDeliverables }, workspace: workspaceId, status: "approved" }) !== approvedDeliverables.length) throw new AppError("Every shared deliverable must be approved in this workspace.", 422);
  const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;
  if (expiresAt && (!Number.isFinite(expiresAt.getTime()) || expiresAt <= new Date())) throw new AppError("Portal expiry must be a future date.", 422);
  const { token, tokenHash } = createInvitationToken();
  const share = await ClientPortalShare.create({ workspace: workspaceId, project: project._id, createdBy: actor, clientName, guestEmailHash: hashInvitationToken(email), tokenHash, role: input.role || "guest", approvedSummary: input.approvedSummary || "", approvedDeliverables, expiresAt });
  const safeShare = share.toObject(); delete safeShare.tokenHash; delete safeShare.guestEmailHash;
  return { share: safeShare, token };
}

export async function updateClientPortalShare(actor, workspaceId, shareId, input) {
  await authorizeBusinessWorkspace(actor, workspaceId); await connectDb();
  const approvedDeliverables = Array.isArray(input?.approvedDeliverables) ? input.approvedDeliverables.slice(0, 50) : [];
  if (approvedDeliverables.length && await DeliverableArtifact.countDocuments({ _id: { $in: approvedDeliverables }, workspace: workspaceId, status: "approved" }) !== approvedDeliverables.length) throw new AppError("Every shared deliverable must be approved in this workspace.", 422);
  const share = await ClientPortalShare.findOneAndUpdate({ _id: shareId, workspace: workspaceId, status: "active" }, { $set: { approvedSummary: String(input?.approvedSummary || ""), approvedDeliverables, status: input?.status === "revoked" ? "revoked" : "active" } }, { new: true }).select("-tokenHash -guestEmailHash").lean();
  if (!share) throw new AppError("Portal share not found.", 404); return share;
}

export async function readClientPortalShare(token) {
  await connectDb(); const share = await ClientPortalShare.findOne({ tokenHash: hashInvitationToken(token), status: "active", $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] }).populate("project", "name status startAt dueAt").lean();
  if (!share) throw new AppError("Portal link is invalid, expired, or revoked.", 404);
  await ClientPortalShare.updateOne({ _id: share._id }, { $set: { lastAccessedAt: new Date() } });
  return { clientName: share.clientName, project: share.project, approvedSummary: share.approvedSummary, approvedDeliverables: share.approvedDeliverables };
}
