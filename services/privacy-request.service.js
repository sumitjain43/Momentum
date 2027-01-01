import crypto from "node:crypto";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { PrivacyRequest } from "@/models/PrivacyRequest";
import { recordAuditEvent } from "@/services/audit-event.service";
import { User } from "@/models/User";
import { Task } from "@/models/Task";
import { Goal } from "@/models/Goal";
import { Habit } from "@/models/Habit";
import { CalendarEvent } from "@/models/CalendarEvent";
import { PersonalProject } from "@/models/PersonalProject";
import { TaskTimeEntry } from "@/models/TaskTimeEntry";
import { CapacityProfile } from "@/models/CapacityProfile";
import { AIConversation, AIMemory, AISuggestion, Timeline, PromptHistory } from "@/models/AIModels";

export async function createPrivacyRequest(user, { type, scope = "account", confirmation }) {
  if (!user || !["export", "delete"].includes(type)) throw new AppError("Invalid privacy request.", 422);
  if (type === "delete" && confirmation !== "DELETE MY DATA") throw new AppError("Deletion confirmation is required.", 422);
  await connectDb();
  const active = await PrivacyRequest.findOne({ user, type, status: { $in: ["queued", "processing"] } }).lean();
  if (active) return active;
  const item = await PrivacyRequest.create({ user, type, scope, confirmation: type === "delete" ? confirmation : null });
  await recordAuditEvent({ actor: user, action: `privacy.${type}.requested`, entityType: "privacy_request", entityId: item._id, metadata: { scope } });
  return item;
}

export async function listPrivacyRequests(user) {
  await connectDb();
  return PrivacyRequest.find({ user }).sort({ createdAt: -1 }).lean();
}

const softDeleteModels = [Task, Goal, Habit, CalendarEvent, PersonalProject, TaskTimeEntry, CapacityProfile, AIConversation, AIMemory, AISuggestion, Timeline, PromptHistory];

async function buildExportArchive(user, scope) {
  const models = scope === "ai" ? [AIConversation, AIMemory, AISuggestion, Timeline, PromptHistory] : scope === "workspace" ? [Task, Goal, Habit, CalendarEvent, PersonalProject, TaskTimeEntry, CapacityProfile] : softDeleteModels;
  const archive = { exportedAt: new Date().toISOString(), scope, resources: {} };
  for (const Model of models) archive.resources[Model.modelName] = await Model.find({ user, isDeleted: { $ne: true } }).lean();
  return archive;
}

export async function processPrivacyRequest(requestId) {
  await connectDb();
  const request = await PrivacyRequest.findOneAndUpdate({ _id: requestId, status: "queued" }, { $set: { status: "processing" } }, { new: true });
  if (!request) throw new AppError("Queued privacy request not found.", 404);
  try {
    let downloadToken = null;
    if (request.type === "export") {
      request.archive = await buildExportArchive(request.user, request.scope);
      downloadToken = crypto.randomBytes(32).toString("hex");
      request.downloadTokenHash = crypto.createHash("sha256").update(downloadToken).digest("hex");
      request.downloadExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
    } else if (request.type === "delete") {
      if (request.scope === "account") {
        await Promise.all(softDeleteModels.map((Model) => Model.updateMany({ user: request.user, isDeleted: false }, { $set: { isDeleted: true, deletedAt: new Date() } })));
        await User.updateOne({ _id: request.user }, { $set: { accountStatus: "deleted", isDeleted: true, deletedAt: new Date() } });
      } else if (request.scope === "ai") {
        await Promise.all([AIConversation, AIMemory, AISuggestion, Timeline, PromptHistory].map((Model) => Model.updateMany({ user: request.user, isDeleted: false }, { $set: { isDeleted: true, deletedAt: new Date() } })));
      }
    }
    request.status = "completed";
    request.completedAt = new Date();
    await request.save();
    await recordAuditEvent({ actor: request.user, action: `privacy.${request.type}.completed`, entityType: "privacy_request", entityId: request._id, metadata: { scope: request.scope } });
    return downloadToken ? { ...request.toObject(), downloadToken } : request;
  } catch (error) {
    request.status = "failed";
    request.error = error.message;
    await request.save();
    throw error;
  }
}

export async function downloadPrivacyExport(user, requestId, token) {
  await connectDb();
  const tokenHash = crypto.createHash("sha256").update(String(token || "")).digest("hex");
  const request = await PrivacyRequest.findOne({ _id: requestId, user, type: "export", status: "completed" }).select("+archive +downloadTokenHash");
  if (!request || request.downloadTokenHash !== tokenHash || !request.downloadExpiresAt || request.downloadExpiresAt <= new Date() || request.downloadedAt) throw new AppError("Export link is invalid or expired.", 410);
  request.downloadedAt = new Date();
  request.downloadTokenHash = null;
  await request.save();
  return request.archive;
}
