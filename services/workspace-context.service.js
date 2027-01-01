import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { Organization } from "@/models/Organization";
import { Workspace } from "@/models/Workspace";
import { WorkspaceMembership } from "@/models/WorkspaceMembership";
import { User } from "@/models/User";

export async function listUserWorkspaces(userId) {
  if (!mongoose.Types.ObjectId.isValid(userId)) throw new AppError("Unauthorized.", 401);
  await connectDb();
  return WorkspaceMembership.find({ user: userId, status: "active" })
    .populate({ path: "workspace", match: { status: "active" }, select: "name kind organization timezone status" })
    .select("workspace role status")
    .lean()
    .then((rows) => rows.filter((row) => row.workspace));
}

export async function createOrganizationWorkspace(userId, { name, timezone = "UTC" }) {
  const normalizedName = String(name || "").trim();
  if (!normalizedName || normalizedName.length > 120) throw new AppError("Organization name is required.", 422);
  await connectDb();
  const organization = await Organization.create({ name: normalizedName, owner: userId, timezone });
  const workspace = await Workspace.create({ kind: "business", name: normalizedName, organization: organization._id, createdBy: userId, timezone });
  await WorkspaceMembership.create({ workspace: workspace._id, user: userId, role: "owner", status: "active", joinedAt: new Date() });
  return { organization, workspace };
}

export async function switchDefaultWorkspace(userId, workspaceId) {
  if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(workspaceId)) throw new AppError("Workspace not found.", 404);
  await connectDb();
  const membership = await WorkspaceMembership.findOne({ user: userId, workspace: workspaceId, status: "active" }).select("_id").lean();
  const workspace = await Workspace.findOne({ _id: workspaceId, status: "active" }).select("_id name kind timezone").lean();
  if (!membership || !workspace) throw new AppError("Workspace not found.", 404);
  await User.updateOne({ _id: userId }, { $set: { defaultWorkspace: workspace._id, timezone: workspace.timezone || "UTC" } });
  return workspace;
}
