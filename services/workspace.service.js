import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { User } from "@/models/User";
import { Workspace } from "@/models/Workspace";
import { WorkspaceMembership } from "@/models/WorkspaceMembership";

let workspaceIndexesPromise;

async function ensureWorkspaceIndexes() {
  if (!workspaceIndexesPromise) {
    workspaceIndexesPromise = Promise.all([Workspace.createIndexes(), WorkspaceMembership.createIndexes()]).catch((error) => {
      workspaceIndexesPromise = null;
      throw error;
    });
  }
  await workspaceIndexesPromise;
}

async function getOrCreatePersonalWorkspace(userId, timezone) {
  const filter = { kind: "personal", personalOwner: userId };
  try {
    return await Workspace.findOneAndUpdate(
      filter,
      {
        $setOnInsert: {
          kind: "personal",
          name: "Personal workspace",
          personalOwner: userId,
          createdBy: userId,
          timezone
        }
      },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    const workspace = await Workspace.findOne(filter);
    if (!workspace) throw error;
    return workspace;
  }
}

async function ensureOwnerMembership(workspaceId, userId) {
  const filter = { workspace: workspaceId, user: userId };
  try {
    return await WorkspaceMembership.findOneAndUpdate(
      filter,
      {
        $setOnInsert: {
          workspace: workspaceId,
          user: userId,
          role: "owner",
          status: "active",
          joinedAt: new Date()
        }
      },
      { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    const membership = await WorkspaceMembership.findOne(filter);
    if (!membership) throw error;
    return membership;
  }
}

export async function ensurePersonalWorkspace(userId, timezone = "UTC") {
  await connectDb();
  await ensureWorkspaceIndexes();

  const workspace = await getOrCreatePersonalWorkspace(userId, timezone);
  if (!workspace || workspace.status !== "active") {
    throw new AppError("Your personal workspace is not active.", 403);
  }

  const membership = await ensureOwnerMembership(workspace._id, userId);
  if (!membership || membership.status !== "active" || membership.role !== "owner") {
    throw new AppError("Your personal workspace membership is not active.", 403);
  }

  await User.updateOne(
    { _id: userId, defaultWorkspace: { $ne: workspace._id } },
    { $set: { defaultWorkspace: workspace._id } }
  );
  return workspace;
}
