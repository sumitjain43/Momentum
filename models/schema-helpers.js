import mongoose from "mongoose";

export const { ObjectId } = mongoose.Schema.Types;

export const softDeleteFields = {
  isDeleted: { type: Boolean, default: false, index: true },
  deletedAt: { type: Date, default: null }
};

export const ownedFields = {
  user: { type: ObjectId, ref: "User", required: true, index: true },
  // Optional during the compatibility window; migration will backfill this from the user's default workspace.
  workspace: { type: ObjectId, ref: "Workspace", default: null, index: true },
  ...softDeleteFields
};

export function schemaOptions(options = {}) {
  return {
    timestamps: true,
    minimize: false,
    ...options
  };
}

export function registerModel(name, schema) {
  return mongoose.models[name] || mongoose.model(name, schema);
}

export const priorityValues = ["low", "medium", "high", "urgent"];
export const taskStatusValues = ["todo", "in_progress", "blocked", "completed", "archived"];
export const goalStatusValues = ["not_started", "active", "paused", "completed", "archived"];
export const habitStatusValues = ["active", "paused", "archived"];
