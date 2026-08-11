import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth } from "@/lib/middleware/api";
import { startFreeTrial } from "@/services/payments/subscription.service";

export async function POST() {
  try {
    const userId = await requireAuth();
    const overview = await startFreeTrial(userId);
    return apiSuccess(overview, "7-day Momentum Brain trial started.");
  } catch (error) {
    return handleRouteError(error);
  }
}
