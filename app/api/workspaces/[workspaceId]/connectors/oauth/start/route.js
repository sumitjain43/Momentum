import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { startConnectorOAuth } from "@/services/connector.service";

export async function POST(request, { params }) {
  try { const { workspaceId } = await params; return securityHeaders(apiSuccess({ oauth: await startConnectorOAuth(await requireAuth(), workspaceId, await request.json()) }, "OAuth contract created.")); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}
