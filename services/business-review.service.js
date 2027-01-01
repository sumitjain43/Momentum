import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { WorkBlocker } from "@/models/WorkBlocker";
import { WorkspaceReview } from "@/models/WorkspaceReview";
import { WeeklyTeamPlan } from "@/models/WeeklyTeamPlan";
import { OrganizationProject } from "@/models/OrganizationProject";
import { OrganizationObjective } from "@/models/OrganizationObjective";
import { TeamAssignment } from "@/models/TeamAssignment";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";

function validId(id, label) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`${label} not found.`, 404); }
async function authorize(actor, workspaceId, capability = workspaceCapabilities.viewWorkspace) { validId(workspaceId, "Workspace"); await requireWorkspaceCapability(actor, workspaceId, capability); await connectDb(); }

export async function listBlockers(actor, workspaceId) { await authorize(actor, workspaceId); return WorkBlocker.find({ workspace: workspaceId }).sort({ status: 1, severity: -1, createdAt: -1 }).lean(); }
export async function createBlocker(actor, workspaceId, data) { await authorize(actor, workspaceId, workspaceCapabilities.manageExecution); if (!data?.title?.trim()) throw new AppError("Blocker title is required.", 422); return WorkBlocker.create({ ...data, workspace: workspaceId, reportedBy: actor }); }
export async function updateBlocker(actor, workspaceId, id, data) { await authorize(actor, workspaceId, workspaceCapabilities.manageExecution); validId(id, "Blocker"); const patch = { ...data }; delete patch.workspace; delete patch.reportedBy; if (["resolved", "wont_fix"].includes(patch.status)) patch.resolvedAt = new Date(); const item = await WorkBlocker.findOneAndUpdate({ _id: id, workspace: workspaceId }, { $set: patch }, { new: true, runValidators: true }); if (!item) throw new AppError("Blocker not found.", 404); return item; }
export async function listReviews(actor, workspaceId, subjectType, subjectId) {
  await authorize(actor, workspaceId);
  const query = {
    workspace: workspaceId,
    $or: [{ visibility: { $ne: "private" } }, { visibility: "private", author: actor }],
    ...(subjectType ? { subjectType } : {}),
    ...(subjectId && mongoose.Types.ObjectId.isValid(subjectId) ? { subjectId } : {})
  };
  return WorkspaceReview.find(query).sort({ createdAt: -1 }).lean();
}

const reviewSubjects = {
  project: OrganizationProject,
  assignment: TeamAssignment,
  objective: OrganizationObjective,
  weekly_plan: WeeklyTeamPlan
};

export async function createReview(actor, workspaceId, data) {
  await authorize(actor, workspaceId, workspaceCapabilities.writeReview);
  if (!reviewSubjects[data?.subjectType] || !validSubject(data.subjectId) || !data?.body?.trim()) throw new AppError("Review subject and body are required.", 422);
  const subject = await reviewSubjects[data.subjectType].findOne({ _id: data.subjectId, workspace: workspaceId }).select("_id").lean();
  if (!subject) throw new AppError("Review subject not found in this workspace.", 404);
  const review = await WorkspaceReview.create({ ...data, workspace: workspaceId, author: actor });
  if (data.subjectType === "weekly_plan" && data.decision === "approve") {
    await WeeklyTeamPlan.updateOne({ _id: data.subjectId, workspace: workspaceId }, { $set: { status: "reviewed", review: { decision: data.decision, reviewedBy: actor, reviewedAt: new Date(), reviewId: review._id } } });
  }
  return review;
}
function validSubject(id) { return mongoose.Types.ObjectId.isValid(id); }
