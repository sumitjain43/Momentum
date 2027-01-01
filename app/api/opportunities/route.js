import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createOpportunity, listOpportunities } from "@/services/opportunity.service";

export async function GET(request) { try { const user = await requireAuth(); const params = Object.fromEntries(request.nextUrl.searchParams); return securityHeaders(apiSuccess({ items: await listOpportunities(user, params) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ item: await createOpportunity(await requireAuth(), await request.json()) }, "Opportunity created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
