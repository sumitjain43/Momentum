import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { activateTestSubscription } from "@/services/payments/subscription.service";

const testActivationSchema = z.object({
  billingCycle: z.enum(["monthly", "yearly"]).default("yearly")
});

export async function POST(request) {
  try {
    const userId = await requireAuth();
    const payload = validate(testActivationSchema, await request.json());
    const overview = await activateTestSubscription(userId, payload.billingCycle);
    return apiSuccess(overview, "Test Momentum Brain subscription activated.");
  } catch (error) {
    return handleRouteError(error);
  }
}
