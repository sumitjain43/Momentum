import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { reviseDeliverable } from "@/services/deliverable.service";
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ item: await reviseDeliverable(await requireAuth(), (await params).id, await request.json()) }, "Deliverable revision saved.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
