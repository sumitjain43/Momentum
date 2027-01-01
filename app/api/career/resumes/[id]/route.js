import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { archiveResumeDraft, updateResumeDraft } from "@/services/resume-draft.service";

export async function PATCH(request, { params }) { try { return securityHeaders(apiSuccess({ item: await updateResumeDraft(await requireAuth(), (await params).id, await request.json()) }, "Resume draft updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function DELETE(_request, { params }) { try { return securityHeaders(apiSuccess({ item: await archiveResumeDraft(await requireAuth(), (await params).id) }, "Resume draft archived.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
