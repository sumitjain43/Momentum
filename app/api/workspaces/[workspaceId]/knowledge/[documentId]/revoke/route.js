import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { revokeKnowledgeDocument } from "@/services/knowledge.service";

export async function POST(request, { params }) { try { const { workspaceId, documentId } = await params; return securityHeaders(apiSuccess({ document: await revokeKnowledgeDocument(await requireAuth(), workspaceId, documentId) }, "Knowledge document revoked.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
