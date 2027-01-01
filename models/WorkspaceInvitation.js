import mongoose from "mongoose";

import { registerModel, schemaOptions } from "@/models/schema-helpers";

const WorkspaceInvitationSchema = new mongoose.Schema(
  {
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true, index: true },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 320 },
    role: { type: String, enum: ["admin", "team_lead", "member", "guest"], required: true },
    tokenHash: { type: String, required: true, unique: true, select: false },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["pending", "accepted", "revoked", "expired"], default: "pending", index: true },
    expiresAt: { type: Date, required: true, index: true },
    acceptedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null }
  },
  schemaOptions()
);

WorkspaceInvitationSchema.index(
  { workspace: 1, email: 1, status: 1 },
  { name: "workspace_pending_invitation_email", partialFilterExpression: { status: "pending" } }
);
WorkspaceInvitationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, name: "workspace_invitation_expiry" });

export const WorkspaceInvitation = registerModel("WorkspaceInvitation", WorkspaceInvitationSchema);
