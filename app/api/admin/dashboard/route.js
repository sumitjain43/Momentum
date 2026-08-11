import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAdmin } from "@/lib/middleware/api";
import { getAdminDashboardMetrics } from "@/services/admin/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    return apiSuccess(await getAdminDashboardMetrics());
  } catch (error) {
    return handleRouteError(error);
  }
}
