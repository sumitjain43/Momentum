import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, rateLimit, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createActionProposal, listActionProposals } from "@/services/action-center.service";
export async function GET(request) { try { rateLimit(request, "ai-action-list", 60); return securityHeaders(apiSuccess({ proposals: await listActionProposals(await requireAuth(), { status: request.nextUrl.searchParams.get("status"), limit: request.nextUrl.searchParams.get("limit") }) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { rateLimit(request, "ai-action-draft", 30); return securityHeaders(apiSuccess({ proposal: await createActionProposal(await requireAuth(), await request.json()) }, "Action proposal created for review.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
