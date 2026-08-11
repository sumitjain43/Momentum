import { z } from "zod";

import { apiSuccess } from "@/lib/api-response";
import { handleRouteError, requireAuth, validate } from "@/lib/middleware/api";
import { confirmRazorpayPayment } from "@/services/payments/subscription.service";

const verifySchema = z.object({
  orderId: z.string().min(1),
  paymentId: z.string().min(1),
  signature: z.string().min(1),
  billingCycle: z.enum(["monthly", "yearly"]).default("monthly")
});

export async function POST(request) {
  try {
    const userId = await requireAuth();
    const payload = validate(verifySchema, await request.json());
    const overview = await confirmRazorpayPayment(userId, payload);
    return apiSuccess(overview, "Payment verified.");
  } catch (error) {
    return handleRouteError(error);
  }
}
