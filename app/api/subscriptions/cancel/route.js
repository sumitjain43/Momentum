import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { cancelSubscription } from "@/services/payments/subscription.service";

export async function POST() {
  try {
    const userId = await requireAuth();
    const overview = await cancelSubscription(userId);
    return apiSuccess(overview, "Subscription cancellation scheduled.");
  } catch (error) {
    return handleRouteError(error);
  }
}
