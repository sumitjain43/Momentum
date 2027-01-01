import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createLearningPath, listLearningPaths } from "@/services/learning-path.service";

export async function GET() { try { return securityHeaders(apiSuccess({ items: await listLearningPaths(await requireAuth()) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ item: await createLearningPath(await requireAuth(), await request.json()) }, "Learning path created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
