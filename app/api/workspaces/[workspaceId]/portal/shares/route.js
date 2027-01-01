import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createClientPortalShare } from "@/services/client-portal.service";
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess(await createClientPortalShare(await requireAuth(), (await params).workspaceId, await request.json()), "Client portal share created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
