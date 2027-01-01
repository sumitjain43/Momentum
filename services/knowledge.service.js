import mongoose from "mongoose";
import { AppError } from "@/lib/errors";
import { connectDb } from "@/lib/db";
import { Organization } from "@/models/Organization";
import { Workspace } from "@/models/Workspace";
import { WorkspaceMembership } from "@/models/WorkspaceMembership";
import { KnowledgeDocument } from "@/models/KnowledgeDocument";
import { KnowledgeChunk } from "@/models/KnowledgeChunk";
import { chunkText, groundedResponse, searchChunkScore } from "@/lib/knowledge-search.mjs";

async function authorizeKnowledgeWorkspace(actor, workspaceId) {
  if (!mongoose.Types.ObjectId.isValid(workspaceId)) throw new AppError("Workspace not found.", 404);
  await connectDb();
  const [workspace, membership] = await Promise.all([
    Workspace.findOne({ _id: workspaceId, status: "active" }).select("kind personalOwner organization").lean(),
    WorkspaceMembership.findOne({ workspace: workspaceId, user: actor, status: "active" }).select("role").lean()
  ]);
  if (!workspace || !membership) throw new AppError("Workspace not found.", 404);
  if (workspace.kind === "personal" && String(workspace.personalOwner) !== String(actor)) throw new AppError("Workspace not found.", 404);
  if (workspace.kind === "business" && !(await Organization.exists({ _id: workspace.organization, status: "active" }))) throw new AppError("Workspace not found.", 404);
  return workspace;
}

export async function ingestKnowledgeDocument(actor, workspaceId, input) {
  await authorizeKnowledgeWorkspace(actor, workspaceId);
  const title = String(input?.title || "").trim(); const content = String(input?.content || "").trim();
  if (!title || !content) throw new AppError("Document title and content are required.", 422);
  const sourceDate = input.sourceDate ? new Date(input.sourceDate) : null;
  if (sourceDate && Number.isNaN(sourceDate.getTime())) throw new AppError("Invalid source date.", 422);
  await connectDb();
  const document = await KnowledgeDocument.create({ workspace: workspaceId, createdBy: actor, title, content, sourceUrl: input.sourceUrl || "", sourceDate, visibility: input.visibility || "workspace", allowedUsers: input.allowedUsers || [] });
  const chunks = chunkText(content).map((chunk) => ({ ...chunk, workspace: workspaceId, document: document._id, permissionsVersion: document.permissionsVersion }));
  await KnowledgeChunk.insertMany(chunks);
  return { document, chunkCount: chunks.length };
}

export async function searchKnowledge(actor, workspaceId, query, limit = 5) {
  await authorizeKnowledgeWorkspace(actor, workspaceId);
  if (!String(query || "").trim()) throw new AppError("Search query is required.", 422);
  await connectDb();
  const documents = await KnowledgeDocument.find({ workspace: workspaceId, status: "active", $or: [{ visibility: "workspace" }, { visibility: "private", createdBy: actor }, { allowedUsers: actor }] }).select("title sourceUrl sourceDate permissionsVersion").lean();
  const documentIds = documents.map((document) => document._id);
  const chunks = await KnowledgeChunk.find({ workspace: workspaceId, document: { $in: documentIds }, isDeleted: false }).lean();
  const byId = new Map(documents.map((document) => [String(document._id), document]));
  const matches = chunks.map((chunk) => ({ chunk, document: byId.get(String(chunk.document)), score: searchChunkScore(query, chunk.content) })).filter((match) => match.document && match.score > 0 && match.chunk.permissionsVersion === match.document.permissionsVersion).sort((a, b) => b.score - a.score).slice(0, Math.min(20, Math.max(1, Number(limit) || 5)));
  return groundedResponse(query, matches);
}

export async function revokeKnowledgeDocument(actor, workspaceId, documentId) {
  await authorizeKnowledgeWorkspace(actor, workspaceId);
  if (!mongoose.Types.ObjectId.isValid(documentId)) throw new AppError("Document not found.", 404);
  await connectDb();
  const document = await KnowledgeDocument.findOneAndUpdate({ _id: documentId, workspace: workspaceId, createdBy: actor, status: "active" }, { $set: { status: "revoked", permissionsVersion: Date.now() } }, { new: true }).lean();
  if (!document) throw new AppError("Document not found.", 404);
  return document;
}
