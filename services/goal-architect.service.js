import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { Goal } from "@/models/Goal";
import { GoalMilestone } from "@/models/GoalMilestone";
import { GoalArchitectDraft } from "@/models/GoalArchitectDraft";
import { buildGoalArchitectDraft } from "@/lib/goal-architect.mjs";
import { ensurePersonalWorkspace } from "@/services/workspace.service";

function validId(id, label) { if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError(`${label} not found.`, 404); }

export async function createGoalArchitectDraft(user, input) {
  let draft; try { draft = buildGoalArchitectDraft(input); } catch (error) { throw new AppError(error.message, 422); }
  await connectDb();
  const workspace = input.workspace || (await ensurePersonalWorkspace(user))._id;
  const idempotencyKey = String(input.idempotencyKey || `goal-architect:${user}:${draft.goal.toLowerCase()}`);
  try {
    return await GoalArchitectDraft.create({ user, workspace, idempotencyKey, ...draft });
  } catch (error) {
    if (error.code === 11000) return GoalArchitectDraft.findOne({ user, idempotencyKey }).lean();
    throw error;
  }
}

export async function acceptGoalArchitectDraft(user, draftId, input = {}) {
  validId(draftId, "Goal architect draft"); await connectDb();
  const draft = await GoalArchitectDraft.findOne({ _id: draftId, user });
  if (!draft) throw new AppError("Goal architect draft not found.", 404);
  if (draft.status === "accepted" && draft.acceptedGoal) return { goalId: String(draft.acceptedGoal), replayed: true };
  if (draft.status !== "draft") throw new AppError("This goal draft is no longer actionable.", 409);
  const selectedIds = new Set(Array.isArray(input.selectedMilestoneIds) ? input.selectedMilestoneIds.map(String) : draft.milestones.filter((item) => item.selected).map((item) => item.clientId));
  const selected = draft.milestones.filter((item) => selectedIds.has(item.clientId));
  const goal = await Goal.create({ user, workspace: draft.workspace, title: draft.goal, description: draft.outcomes.join("\n"), deadline: selected.reduce((latest, item) => item.dueAt && (!latest || item.dueAt > latest) ? item.dueAt : latest, null), notes: draft.constraints.join("\n") });
  const milestones = await GoalMilestone.insertMany(selected.map((item, order) => ({ user, workspace: draft.workspace, goal: goal._id, title: item.title, description: item.description, deadline: item.dueAt, order })));
  draft.status = "accepted"; draft.acceptedGoal = goal._id; draft.acceptedAt = new Date(); await draft.save();
  return { goal, milestones, replayed: false };
}
