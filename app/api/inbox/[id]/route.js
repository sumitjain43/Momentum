import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { updateCapture } from "@/services/inbox.service";

export async function PATCH(request, { params }) { try { return securityHeaders(apiSuccess({ item: await updateCapture(await requireAuth(), (await params).id, await request.json()) }, "Capture updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
