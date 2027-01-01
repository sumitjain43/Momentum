import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createEngagement, listEngagements } from "@/services/client-engagement.service";

export async function GET() { try { return securityHeaders(apiSuccess({ items: await listEngagements(await requireAuth()) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ item: await createEngagement(await requireAuth(), await request.json()) }, "Client engagement created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
