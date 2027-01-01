import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, rateLimit, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { executeActionProposal } from "@/services/action-center.service";
export async function POST(request, { params }) { try { rateLimit(request, "ai-action-execute", 10); return securityHeaders(apiSuccess(await executeActionProposal(await requireAuth(), (await params).id), "Approved action executed.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
