import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { archiveLearningPath, updateLearningPath } from "@/services/learning-path.service";

export async function PATCH(request, { params }) { try { return securityHeaders(apiSuccess({ item: await updateLearningPath(await requireAuth(), (await params).id, await request.json()) }, "Learning path updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function DELETE(_request, { params }) { try { return securityHeaders(apiSuccess({ item: await archiveLearningPath(await requireAuth(), (await params).id) }, "Learning path archived.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
