import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { getSubscriptionOverview } from "@/services/payments/subscription.service";

export async function GET() {
  try {
    const userId = await requireAuth();
    const overview = await getSubscriptionOverview(userId);
    return apiSuccess(overview);
  } catch (error) {
    return handleRouteError(error);
  }
}
