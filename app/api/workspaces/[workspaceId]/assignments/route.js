import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createAssignment, listAssignments } from "@/services/business-execution.service";

export async function GET(request, { params }) { try { const { workspaceId } = await params; return securityHeaders(apiSuccess({ items: await listAssignments(await requireAuth(), workspaceId, request.nextUrl.searchParams.get("assignee")) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request, { params }) { try { return securityHeaders(apiSuccess({ item: await createAssignment(await requireAuth(), (await params).workspaceId, await request.json()) }, "Assignment created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
