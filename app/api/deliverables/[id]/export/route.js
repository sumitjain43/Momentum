import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { exportDeliverable } from "@/services/deliverable.service";
export async function GET(request, { params }) { try { return securityHeaders(apiSuccess(await exportDeliverable(await requireAuth(), (await params).id), "Deliverable export prepared.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
