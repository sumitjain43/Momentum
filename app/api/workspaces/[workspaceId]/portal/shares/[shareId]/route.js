import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { updateClientPortalShare } from "@/services/client-portal.service";

export async function PATCH(request, { params }) {
  try { const { workspaceId, shareId } = await params; return securityHeaders(apiSuccess({ share: await updateClientPortalShare(await requireAuth(), workspaceId, shareId, await request.json()) }, "Client portal share updated.")); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function DELETE(request, { params }) {
  try { const { workspaceId, shareId } = await params; return securityHeaders(apiSuccess({ share: await updateClientPortalShare(await requireAuth(), workspaceId, shareId, { status: "revoked" }) }, "Client portal share revoked.")); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}
