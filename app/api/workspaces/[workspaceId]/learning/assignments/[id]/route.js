import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { updateLearningAssignment } from "@/services/learning-assignment.service";
export async function PATCH(request, { params }) { try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ item: await updateLearningAssignment(await requireAuth(), workspaceId, id, await request.json()) }, "Learning assignment updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
