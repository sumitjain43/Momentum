import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { normalizeCapacityProfile, planCapacity } from "@/lib/capacity-planning.mjs";
import { CapacityProfile } from "@/models/CapacityProfile";
import { Task } from "@/models/Task";
import { User } from "@/models/User";

async function workspaceFor(user) {
  const account = await User.findById(user).select("defaultWorkspace").lean();
  return account?.defaultWorkspace || null;
}

export async function getCapacityProfile(user) {
  await connectDb();
  const workspace = await workspaceFor(user);
  let profile = await CapacityProfile.findOne({ user, workspace }).lean();
  if (!profile) {
    const { usableMinutes: _usableMinutes, ...defaults } = normalizeCapacityProfile({});
    profile = await CapacityProfile.create({ user, workspace, ...defaults });
  }
  return profile;
}

export async function updateCapacityProfile(user, input) {
  await connectDb();
  const workspace = await workspaceFor(user);
  const current = await CapacityProfile.findOne({ user, workspace }).lean();
  const { usableMinutes: _usableMinutes, ...profile } = normalizeCapacityProfile({ ...(current || {}), ...input });
  return CapacityProfile.findOneAndUpdate({ user, workspace }, { $set: profile, $setOnInsert: { user, workspace } }, { upsert: true, new: true, runValidators: true }).lean();
}

export async function getCapacityPlan(user) {
  const profile = await getCapacityProfile(user);
  const tasks = await Task.find({ user, isDeleted: false, status: { $nin: ["completed", "archived"] } })
    .select("_id title estimatedDuration priority deadline")
    .sort({ deadline: 1, priority: -1 })
    .limit(500)
    .lean();
  if (!tasks.length) return { profile, plan: planCapacity([], profile) };
  return { profile, plan: planCapacity(tasks, profile) };
}

export function validateCapacityUpdate(input) {
  if (!input || typeof input !== "object") throw new AppError("Capacity settings are required.", 422);
  return input;
}
