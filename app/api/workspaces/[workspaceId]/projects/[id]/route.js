import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { updateProject } from "@/services/business-execution.service";

export async function PATCH(request, { params }) { try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ item: await updateProject(await requireAuth(), workspaceId, id, await request.json()) }, "Project updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
