import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { revokeConnector } from "@/services/connector.service";
export async function DELETE(request, { params }) { try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ connector: await revokeConnector(await requireAuth(), workspaceId, id) }, "Connector revoked.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
