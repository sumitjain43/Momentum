import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { archiveEngagement, updateEngagement } from "@/services/client-engagement.service";

export async function PATCH(request, { params }) { try { return securityHeaders(apiSuccess({ item: await updateEngagement(await requireAuth(), (await params).id, await request.json()) }, "Engagement updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function DELETE(_request, { params }) { try { return securityHeaders(apiSuccess({ item: await archiveEngagement(await requireAuth(), (await params).id) }, "Engagement archived.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
