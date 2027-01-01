import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { updateObjective } from "@/services/organization-objective.service";

export async function PATCH(request, { params }) { try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ item: await updateObjective(await requireAuth(), workspaceId, id, await request.json()) }, "Organization objective updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
