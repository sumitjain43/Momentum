import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { updateCommitment } from "@/services/commitment-radar.service";

export async function PATCH(request, { params }) { try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ item: await updateCommitment(await requireAuth(), workspaceId, id, await request.json()) }, "Commitment updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
