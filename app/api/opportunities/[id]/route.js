import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { deleteOpportunity, updateOpportunity } from "@/services/opportunity.service";

export async function PATCH(request, { params }) { try { return securityHeaders(apiSuccess({ item: await updateOpportunity(await requireAuth(), (await params).id, await request.json()) }, "Opportunity updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function DELETE(_request, { params }) { try { return securityHeaders(apiSuccess({ item: await deleteOpportunity(await requireAuth(), (await params).id) }, "Opportunity deleted.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
