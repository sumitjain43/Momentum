import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { deleteCareerRoadmap, updateCareerRoadmap } from "@/services/career-roadmap.service";

export async function PATCH(request, { params }) { try { return securityHeaders(apiSuccess({ item: await updateCareerRoadmap(await requireAuth(), (await params).id, await request.json()) }, "Career roadmap updated.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function DELETE(_request, { params }) { try { return securityHeaders(apiSuccess({ item: await deleteCareerRoadmap(await requireAuth(), (await params).id) }, "Career roadmap archived.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
