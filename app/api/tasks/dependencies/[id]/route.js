import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { deleteDependency } from "@/services/task-dependency.service";
export async function DELETE(request, { params }) { try { return securityHeaders(apiSuccess({ item: await deleteDependency(await requireAuth(), (await params).id) }, "Task dependency deleted.")); } catch (error) { return securityHeaders(handleRouteError(error)); } }
