import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { getAgentRun } from "@/services/agent-orchestration.service";
export async function GET(request, { params }) { try { return securityHeaders(apiSuccess({ run: await getAgentRun(await requireAuth(), (await params).id) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
