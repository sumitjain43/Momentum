import mongoose from "mongoose";

import { registerModel, schemaOptions } from "@/models/schema-helpers";

const WorkspaceSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ["personal", "business"], required: true, index: true },
    name: { type: String, trim: true, required: true, maxlength: 120 },
    personalOwner: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: ["active", "suspended", "deleted"], default: "active", index: true },
    timezone: { type: String, trim: true, default: "UTC" },
    settings: { type: mongoose.Schema.Types.Mixed, default: () => ({}) }
  },
  schemaOptions()
);

WorkspaceSchema.pre("validate", function validateOwnership(next) {
  if (this.kind === "personal" && (!this.personalOwner || this.organization)) {
    this.invalidate("personalOwner", "A personal workspace must have one personal owner and no organization.");
  }
  if (this.kind === "business" && (!this.organization || this.personalOwner)) {
    this.invalidate("organization", "A business workspace must belong to one organization and have no personal owner.");
  }
  next();
});

WorkspaceSchema.index(
  { personalOwner: 1 },
  { unique: true, partialFilterExpression: { kind: "personal" }, name: "workspace_personal_owner_unique" }
);
WorkspaceSchema.index({ organization: 1, kind: 1, status: 1 });

export const Workspace = registerModel("Workspace", WorkspaceSchema);
