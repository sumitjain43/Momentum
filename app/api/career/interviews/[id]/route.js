import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { archiveInterviewSession, updateInterviewSession } from "@/services/interview.service";

export async function PATCH(request, { params }) { try { return securityHeaders(apiSuccess({ item: await updateInterviewSession(await requireAuth(), (await params).id, await request.json()) }, "Interview session updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function DELETE(_request, { params }) { try { return securityHeaders(apiSuccess({ item: await archiveInterviewSession(await requireAuth(), (await params).id) }, "Interview session archived.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
