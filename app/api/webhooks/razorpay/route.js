import { apiSuccess } from "@/lib/api-response";
import { handleRouteError } from "@/lib/middleware/api";
import { connectDb } from "@/lib/db";
import { PaymentHistory } from "@/models/PaymentHistory";
import { Subscription } from "@/models/Subscription";
import { SubscriptionHistory } from "@/models/SubscriptionHistory";
import { User } from "@/models/User";
import { verifyRazorpayWebhookSignature } from "@/services/payments/razorpay.service";

export async function POST(request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");
    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return Response.json({ success: false, message: "Invalid webhook signature." }, { status: 400 });
    }

    await connectDb();
    const event = JSON.parse(rawBody);
    const subscriptionEntity = event.payload?.subscription?.entity;
    const paymentEntity = event.payload?.payment?.entity;
    const userId = subscriptionEntity?.notes?.userId || paymentEntity?.notes?.userId;

    if (userId) {
      await PaymentHistory.create({
        userId,
        event: event.event,
        status: paymentEntity?.status || subscriptionEntity?.status,
        transactionId: paymentEntity?.id || subscriptionEntity?.id,
        payload: event
      });
    }

    if (userId && subscriptionEntity) {
      const statusMap = {
        active: "active",
        authenticated: "active",
        pending: "pending",
        halted: "paused",
        cancelled: "cancelled",
        completed: "expired",
        expired: "expired"
      };
      const nextStatus = statusMap[subscriptionEntity.status] || "pending";
      const periodEnd = subscriptionEntity.current_end ? new Date(subscriptionEntity.current_end * 1000) : undefined;
      const subscription = await Subscription.findOneAndUpdate(
        { provider: "razorpay", providerSubscriptionId: subscriptionEntity.id },
        { status: nextStatus, renewalDate: periodEnd, expiryDate: periodEnd, metadata: subscriptionEntity },
        { new: true }
      );
      await User.findByIdAndUpdate(userId, {
        "subscription.planKey": nextStatus === "active" ? "momentum_brain" : "free",
        "subscription.status": nextStatus,
        "subscription.currentPeriodEnd": periodEnd,
        "subscription.renewalDate": periodEnd,
        "subscription.razorpaySubscriptionId": subscriptionEntity.id
      });
      await SubscriptionHistory.create({ userId, subscriptionId: subscription?._id, event: event.event, toStatus: nextStatus, planKey: "momentum_brain", payload: event });
    }

    return apiSuccess({ received: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
