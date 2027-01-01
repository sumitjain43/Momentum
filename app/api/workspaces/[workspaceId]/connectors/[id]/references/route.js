import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { upsertExternalReference } from "@/services/connector.service";
export async function POST(request, { params }) { try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ reference: await upsertExternalReference(await requireAuth(), workspaceId, id, await request.json()) }, "External reference synchronized.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
