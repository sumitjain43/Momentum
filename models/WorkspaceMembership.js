import mongoose from "mongoose";

import { registerModel, schemaOptions } from "@/models/schema-helpers";

const WorkspaceMembershipSchema = new mongoose.Schema(
  {
    workspace: { type: mongoose.Schema.Types.ObjectId, ref: "Workspace", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["owner", "admin", "team_lead", "member", "guest"], required: true },
    status: { type: String, enum: ["active", "invited", "revoked"], default: "active", index: true },
    invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    joinedAt: { type: Date, default: null },
    revokedAt: { type: Date, default: null },
    revokedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
  },
  schemaOptions()
);

WorkspaceMembershipSchema.index({ workspace: 1, user: 1 }, { unique: true, name: "workspace_membership_unique" });
WorkspaceMembershipSchema.index({ user: 1, status: 1 });

export const WorkspaceMembership = registerModel("WorkspaceMembership", WorkspaceMembershipSchema);
