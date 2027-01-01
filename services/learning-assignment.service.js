import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { LearningAssignment } from "@/models/LearningAssignment";
import { WorkspaceMembership } from "@/models/WorkspaceMembership";
import { authorizeBusinessMember, authorizeBusinessWorkspace } from "@/services/business-workspace.service";
import { requireWorkspaceCapability } from "@/services/workspace-access.service";
import { workspaceCapabilities } from "@/lib/workspace-access-policy.mjs";

export async function createLearningAssignment(actor, workspaceId, input) {
  const workspace = await authorizeBusinessWorkspace(actor, workspaceId, workspaceCapabilities.manageExecution); const learner = input?.learner;
  if (!mongoose.Types.ObjectId.isValid(learner) || !(await WorkspaceMembership.exists({ workspace: workspaceId, user: learner, status: "active" }))) throw new AppError("Learner must be an active workspace member.", 422);
  if (!String(input?.title || "").trim()) throw new AppError("Learning assignment title is required.", 422); await connectDb();
  return LearningAssignment.create({ workspace: workspaceId, organization: workspace.organization, learner, assignedBy: actor, title: input.title, resourceUrl: input.resourceUrl || "", dueAt: input.dueAt || null });
}
export async function listLearningAssignments(actor, workspaceId, learner = null) {
  const access = await requireWorkspaceCapability(actor, workspaceId, workspaceCapabilities.viewWorkspace);
  await authorizeBusinessMember(actor, workspaceId); await connectDb();
  const canSeeAll = ["owner", "admin", "team_lead"].includes(access.membershipRole);
  const query = canSeeAll && learner ? { workspace: workspaceId, learner } : canSeeAll ? { workspace: workspaceId } : { workspace: workspaceId, $or: [{ learner: actor }, { assignedBy: actor }] };
  return LearningAssignment.find(query).sort({ dueAt: 1, createdAt: -1 }).lean();
}
export async function updateLearningAssignment(actor, workspaceId, id, input) { await authorizeBusinessMember(actor, workspaceId); await connectDb(); const item = await LearningAssignment.findOne({ _id: id, workspace: workspaceId }); if (!item) throw new AppError("Learning assignment not found.", 404); if (String(item.learner) !== String(actor) && String(item.assignedBy) !== String(actor)) throw new AppError("Learning assignment access denied.", 403); if (input.status) item.status = input.status; if (Array.isArray(input.evidence)) item.evidence = input.evidence; if (item.status === "completed") item.completedAt = new Date(); await item.save(); return item; }
