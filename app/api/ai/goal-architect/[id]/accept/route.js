import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, rateLimit, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { acceptGoalArchitectDraft } from "@/services/goal-architect.service";

export async function POST(request, { params }) { try { rateLimit(request, "goal-architect-accept", 10); return securityHeaders(apiSuccess(await acceptGoalArchitectDraft(await requireAuth(), (await params).id, await request.json()), "Selected goal nodes accepted.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
