import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createMarketWatch } from "@/services/market-intelligence.service";
export async function POST(request) { try { return securityHeaders(apiSuccess({ watch: await createMarketWatch(await requireAuth(), await request.json()) }, "Market watch created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
