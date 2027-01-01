import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createLearningAssignment, listLearningAssignments } from "@/services/learning-assignment.service";
export async function GET(request, { params }) { try { const { workspaceId } = await params; return securityHeaders(apiSuccess({ items: await listLearningAssignments(await requireAuth(), workspaceId, request.nextUrl.searchParams.get("learner")) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ item: await createLearningAssignment(await requireAuth(), (await params).workspaceId, await request.json()) }, "Learning assignment created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
