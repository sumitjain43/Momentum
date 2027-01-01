import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, rateLimit, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createBoundedAgentRun } from "@/services/agent-orchestration.service";
export async function POST(request) { try { rateLimit(request, "ai-agents", 10); return securityHeaders(apiSuccess({ run: await createBoundedAgentRun(await requireAuth(), await request.json()) }, "Bounded agent run planned.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
