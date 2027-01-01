import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { respondToAssignment } from "@/services/business-execution.service";

export async function POST(request, { params }) { try { const { workspaceId, id } = await params; return securityHeaders(apiSuccess({ item: await respondToAssignment(await requireAuth(), workspaceId, id, await request.json()) }, "Assignment response recorded.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
