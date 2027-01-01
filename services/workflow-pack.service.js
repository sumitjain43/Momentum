import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { WorkflowPack } from "@/models/WorkflowPack";
import { authorizeBusinessWorkspace } from "@/services/business-workspace.service";

function validate(input = {}) { for (const key of ["department", "name", "namedBuyer", "problem", "successBaseline", "permissionReview"]) if (!String(input[key] || "").trim()) throw new AppError(`${key} is required for a workflow pack.`, 422); }
export async function createWorkflowPack(actor, workspaceId, input) { const workspace = await authorizeBusinessWorkspace(actor, workspaceId); validate(input); await connectDb(); return WorkflowPack.create({ workspace: workspaceId, organization: workspace.organization, createdBy: actor, department: input.department, name: input.name, namedBuyer: input.namedBuyer, problem: input.problem, successBaseline: input.successBaseline, permissionReview: input.permissionReview, template: input.template || { steps: [] }, status: input.status || "draft" }); }
export async function listWorkflowPacks(actor, workspaceId) { await authorizeBusinessWorkspace(actor, workspaceId); await connectDb(); return WorkflowPack.find({ workspace: workspaceId }).sort({ updatedAt: -1 }).lean(); }
export async function updateWorkflowPack(actor, workspaceId, id, input) { await authorizeBusinessWorkspace(actor, workspaceId); await connectDb(); const item = await WorkflowPack.findOneAndUpdate({ _id: id, workspace: workspaceId }, { $set: input }, { new: true, runValidators: true }).lean(); if (!item) throw new AppError("Workflow pack not found.", 404); return item; }
