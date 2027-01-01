import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, securityHeaders } from "@/lib/middleware/api";
import { deleteTaskTimeEntry } from "@/services/task-time.service";

export async function DELETE(_request, { params }) {
  try {
    const { id, entryId } = await params;
    return securityHeaders(apiSuccess({ entry: await deleteTaskTimeEntry(await requireAuth(), id, entryId) }, "Time entry removed."));
  } catch (error) {
    return securityHeaders(handleRouteError(error));
  }
}
