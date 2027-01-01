import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { ingestKnowledgeDocument, searchKnowledge } from "@/services/knowledge.service";

export async function GET(request, { params }) { try { const { workspaceId } = await params; return securityHeaders(apiSuccess(await searchKnowledge(await requireAuth(), workspaceId, request.nextUrl.searchParams.get("q"), request.nextUrl.searchParams.get("limit")), "Knowledge search completed.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess(await ingestKnowledgeDocument(await requireAuth(), (await params).workspaceId, await request.json()), "Knowledge document ingested.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
