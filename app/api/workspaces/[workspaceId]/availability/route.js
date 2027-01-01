import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { listSharedAvailability, saveOwnAvailability } from "@/services/business-availability.service";

export async function GET(_request, { params }) {
  try { return securityHeaders(apiSuccess(await listSharedAvailability(await requireAuth(), (await params).workspaceId))); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}

export async function PUT(request, { params }) {
  try { return securityHeaders(apiSuccess({ item: await saveOwnAvailability(await requireAuth(), (await params).workspaceId, await request.json()) }, "Availability saved.")); }
  catch (error) { return securityHeaders(handleRouteError(error)); }
}
