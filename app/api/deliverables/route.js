import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createDeliverable, listDeliverables } from "@/services/deliverable.service";
export async function GET(request) { try { return securityHeaders(apiSuccess({ items: await listDeliverables(await requireAuth(), { task: request.nextUrl.searchParams.get("task") }) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ item: await createDeliverable(await requireAuth(), await request.json()) }, "Deliverable draft created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
