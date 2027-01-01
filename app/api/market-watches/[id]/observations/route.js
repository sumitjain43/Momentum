import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { addMarketObservations } from "@/services/market-intelligence.service";
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ watch: await addMarketObservations(await requireAuth(), (await params).id, (await request.json()).observations || []) }, "Market observations added.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
