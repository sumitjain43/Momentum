import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, rateLimit, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createGoalArchitectDraft } from "@/services/goal-architect.service";

export async function POST(request) { try { rateLimit(request, "goal-architect", 20); return securityHeaders(apiSuccess({ draft: await createGoalArchitectDraft(await requireAuth(), await request.json()) }, "Goal architecture draft created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
