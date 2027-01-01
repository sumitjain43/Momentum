import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { canInstallExtension, extensionCatalog } from "@/lib/extension-policy.mjs";
import { ExtensionInstallation } from "@/models/ExtensionInstallation";

export function listExtensionCatalog(env = process.env) { return extensionCatalog(env); }

export async function installExtension(userId, { extensionId, permissions = [], workspaceId = null } = {}, env = process.env) {
  if (workspaceId && !mongoose.Types.ObjectId.isValid(workspaceId)) throw new AppError("Invalid workspace.", 422);
  const decision = canInstallExtension(extensionId, permissions, env);
  if (!decision.allowed) throw new AppError(decision.reason, 403);
  await connectDb();
  return ExtensionInstallation.findOneAndUpdate(
    { userId, workspaceId: workspaceId || null, extensionId },
    { $set: { version: decision.definition.version, permissions, status: "installed", revokedAt: null }, $setOnInsert: { grantedAt: new Date() } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  ).lean();
}

export async function listInstalledExtensions(userId, workspaceId = null) {
  await connectDb();
  return ExtensionInstallation.find({ userId, workspaceId: workspaceId || null }).sort({ createdAt: -1 }).lean();
}

export async function revokeExtension(userId, extensionId, workspaceId = null) {
  await connectDb();
  const installation = await ExtensionInstallation.findOneAndUpdate(
    { userId, workspaceId: workspaceId || null, extensionId, status: "installed" },
    { $set: { status: "revoked", revokedAt: new Date() } },
    { new: true }
  ).lean();
  if (!installation) throw new AppError("Extension installation not found.", 404);
  return installation;
}
