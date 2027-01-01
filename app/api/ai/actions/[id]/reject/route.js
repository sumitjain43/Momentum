import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, rateLimit, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { decideActionProposal } from "@/services/action-center.service";
export async function POST(request, { params }) { try { rateLimit(request, "ai-action-reject", 20); return securityHeaders(apiSuccess({ proposal: await decideActionProposal(await requireAuth(), (await params).id, "reject") }, "Action proposal rejected.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
