import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { BusinessAvailability } from "@/models/BusinessAvailability";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";
import { normalizeAvailability, publicAvailabilityView } from "@/lib/business-availability.mjs";

function validId(id, label) {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`${label} not found.`, 404);
}

export async function listSharedAvailability(actor, workspaceId) {
  validId(workspaceId, "Workspace");
  const access = await requireWorkspaceCapability(actor, workspaceId, workspaceCapabilities.viewWorkspace);
  if (access.workspaceKind !== "business") throw new AppError("Business workspace not found.", 404);
  await connectDb();
  const items = await BusinessAvailability.find({ workspace: workspaceId, shareEnabled: true })
    .select("user mode timezone weekly shareEnabled")
    .lean();
  return { items: items.map(publicAvailabilityView), privacy: "Only explicitly shared free/busy or declared blocks are returned; event names and notes are never returned." };
}

export async function saveOwnAvailability(actor, workspaceId, input) {
  validId(workspaceId, "Workspace");
  const access = await requireWorkspaceCapability(actor, workspaceId, workspaceCapabilities.viewWorkspace);
  if (access.workspaceKind !== "business") throw new AppError("Business workspace not found.", 404);
  await connectDb();
  let normalized;
  try { normalized = normalizeAvailability(input); } catch (error) { throw new AppError(error.message, 422); }
  const item = await BusinessAvailability.findOneAndUpdate(
    { workspace: workspaceId, user: actor },
    { $set: { ...normalized, timezone: String(input?.timezone || "UTC").trim().slice(0, 80) || "UTC" } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  ).select("user mode timezone weekly shareEnabled").lean();
  return { ...publicAvailabilityView(item), workspaceId: access.workspaceId };
}
