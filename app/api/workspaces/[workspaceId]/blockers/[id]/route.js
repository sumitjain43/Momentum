import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { updateBlocker } from "@/services/business-review.service";

export async function PATCH(request, { params }) { try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ item: await updateBlocker(await requireAuth(), workspaceId, id, await request.json()) }, "Blocker updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
