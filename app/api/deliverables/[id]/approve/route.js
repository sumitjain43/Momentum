import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { approveDeliverable } from "@/services/deliverable.service";
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ item: await approveDeliverable(await requireAuth(), (await params).id) }, "Deliverable approved.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
