import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { createDependency, listDependencies } from "@/services/task-dependency.service";
export async function GET(request) { try { return securityHeaders(apiSuccess({ items: await listDependencies(await requireAuth(), request.nextUrl.searchParams.get("taskId")) })); } catch (error) { return securityHeaders(handleRouteError(error)); } }
export async function POST(request) { try { return securityHeaders(apiSuccess({ item: await createDependency(await requireAuth(), await request.json()) }, "Task dependency created.", 201)); } catch (error) { return securityHeaders(handleRouteError(error)); } }
