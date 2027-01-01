import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { updateWorkflowPack } from "@/services/workflow-pack.service";
export async function PATCH(request, { params }) { try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ item: await updateWorkflowPack(await requireAuth(), workspaceId, id, await request.json()) }, "Workflow pack updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
