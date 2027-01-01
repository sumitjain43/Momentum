import { connectDb } from "@/lib/db";
import { Task } from "@/models/Task";
import { Goal } from "@/models/Goal";
import { Habit } from "@/models/Habit";
import { CalendarEvent } from "@/models/CalendarEvent";
import { PersonalProject } from "@/models/PersonalProject";
import { TaskTimeEntry } from "@/models/TaskTimeEntry";
import { CapacityProfile } from "@/models/CapacityProfile";
import { summarizeOwnership } from "@/lib/migration/ownership-inventory.mjs";
import { User } from "@/models/User";

const inventories = [
  ["tasks", Task],
  ["goals", Goal],
  ["habits", Habit],
  ["calendar", CalendarEvent],
  ["projects", PersonalProject],
  ["task_time_entries", TaskTimeEntry],
  ["capacity_profiles", CapacityProfile]
];

export async function runOwnershipDryRun() {
  await connectDb();
  const report = {};
  for (const [name, Model] of inventories) {
    const records = await Model.find({}).select("user workspace").lean();
    report[name] = { total: records.length, ...summarizeOwnership(records) };
  }
  return { mode: "dry_run", generatedAt: new Date().toISOString(), report };
}

export async function backfillOwnership({ dryRun = true, confirm } = {}) {
  if (!dryRun && confirm !== "BACKFILL OWNERSHIP") throw new Error("Explicit backfill confirmation is required.");
  await connectDb();
  const users = await User.find({ defaultWorkspace: { $ne: null }, accountStatus: { $nin: ["deleted", "deactivated"] } }).select("_id defaultWorkspace").lean();
  const result = { mode: dryRun ? "dry_run" : "write", users: users.length, updated: {}, skipped: 0 };
  for (const [name, Model] of inventories) {
    result.updated[name] = 0;
    for (const user of users) {
      const filter = { user: user._id, $or: [{ workspace: null }, { workspace: { $exists: false } }] };
      if (dryRun) result.updated[name] += await Model.countDocuments(filter);
      else result.updated[name] += (await Model.updateMany(filter, { $set: { workspace: user.defaultWorkspace } })).modifiedCount;
    }
  }
  return result;
}
