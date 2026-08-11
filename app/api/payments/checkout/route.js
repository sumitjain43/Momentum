import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { createCheckout } from "@/services/payments/subscription.service";

const checkoutSchema = z.object({
  billingCycle: z.enum(["monthly", "yearly"]).default("monthly")
});

export async function POST(request) {
  try {
    const userId = await requireAuth();
    const payload = validate(checkoutSchema, await request.json());
    const checkout = await createCheckout(userId, payload.billingCycle);
    return apiSuccess(checkout, "Checkout created.");
  } catch (error) {
    return handleRouteError(error);
  }
}
