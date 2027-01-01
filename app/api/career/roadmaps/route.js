import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createCareerRoadmap, listCareerRoadmaps } from "@/services/career-roadmap.service";

export async function GET() { try { return securityHeaders(apiSuccess({ items: await listCareerRoadmaps(await requireAuth()) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ item: await createCareerRoadmap(await requireAuth(), await request.json()) }, "Career roadmap created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
