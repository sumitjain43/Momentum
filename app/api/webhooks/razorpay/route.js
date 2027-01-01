import { apiSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/middleware/api";
import { verifyRazorpayWebhookSignature } from "@/services/payments/razorpay.service";
import { processRazorpayWebhook } from "@/services/payments/webhook.service";

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");
    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return Response.json({ success: false, message: "Invalid webhook signature." }, { status: 400 });
    }

    return apiSuccess(await processRazorpayWebhook({ rawBody, signature, eventIdHeader: request.headers.get("x-razorpay-event-id") }));
  } catch (error) {
    return handleRouteError(error);
  }
}
