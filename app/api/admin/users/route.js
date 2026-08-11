import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAdmin } from "@/lib/middleware/api";
import { listAdminUsers } from "@/services/admin/admin.service";

export async function GET(request) {
  try {
    await requireAdmin();
    return apiSuccess(await listAdminUsers(request.nextUrl.searchParams));
  } catch (error) {
    return handleRouteError(error);
  }
}
