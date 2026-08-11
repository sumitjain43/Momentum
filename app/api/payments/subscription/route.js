import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { createProviderSubscription } from "@/services/payments/subscription.service";

const subscriptionSchema = z.object({
  billingCycle: z.enum(["monthly", "yearly"]).default("monthly")
});

export async function POST(request) {
  try {
    const userId = await requireAuth();
    const payload = validate(subscriptionSchema, await request.json());
    const subscription = await createProviderSubscription(userId, payload.billingCycle);
    return apiSuccess(subscription, "Razorpay subscription created.");
  } catch (error) {
    return handleRouteError(error);
  }
}
