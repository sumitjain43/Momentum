import crypto from "node:crypto";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { normalizeProviderEventId, shouldApplyProviderEvent, subscriptionAccessStatus } from "@/lib/billing-policy.mjs";
import { PaymentProviderEvent } from "@/models/PaymentProviderEvent";
import { PaymentHistory } from "@/models/PaymentHistory";
import { Payment } from "@/models/Payment";
import { Subscription } from "@/models/Subscription";
import { SubscriptionHistory } from "@/models/SubscriptionHistory";
import { User } from "@/models/User";
import { upsertEntitlement } from "@/services/entitlement.service";
import { paymentEntityReference, paymentEventOutcome } from "@/lib/payment-lifecycle.mjs";
import mongoose from "mongoose";

const statusMap = Object.freeze({ active: "active", authenticated: "active", pending: "pending", halted: "paused", cancelled: "cancelled", completed: "expired", expired: "expired" });

function occurredAt(event) {
  const value = event.created_at ? new Date(Number(event.created_at) * 1000) : new Date();
  return Number.isNaN(value.getTime()) ? new Date() : value;
}

async function claimEvent(provider, eventId, eventType, rawBody, eventTime) {
  const payloadHash = crypto.createHash("sha256").update(rawBody).digest("hex");
  try {
    return { event: await PaymentProviderEvent.create({ provider, eventId, eventType, payloadHash, occurredAt: eventTime }), replayed: false };
  } catch (error) {
    if (error.code !== 11000) throw error;
    const existing = await PaymentProviderEvent.findOne({ provider, eventId });
    if (!existing) throw error;
    if (["succeeded", "ignored"].includes(existing.status)) return { event: existing, replayed: true };
    const claimed = await PaymentProviderEvent.findOneAndUpdate({ _id: existing._id, status: "failed" }, { $set: { status: "processing", error: "", occurredAt: eventTime } }, { new: true });
    return { event: claimed || existing, replayed: Boolean(!claimed) };
  }
}

async function reconcilePaymentEvent({ event, paymentEntity, userId }) {
  const outcome = paymentEventOutcome(event.event, paymentEntity?.status);
  if (!paymentEntity || !userId || !mongoose.Types.ObjectId.isValid(userId) || outcome === "unknown") return null;
  const reference = paymentEntityReference(paymentEntity);
  if (!reference) return null;
  const lookup = {
    userId,
    $or: [{ razorpayPaymentId: reference }, { razorpayOrderId: paymentEntity.order_id }, { transactionId: reference }]
  };
  const update = { $set: { rawPayload: paymentEntity, transactionId: reference } };
  if (outcome === "failed") update.$set = { ...update.$set, status: "failed", failureReason: String(paymentEntity.error_description || paymentEntity.error_reason || "Provider payment failed").slice(0, 500) };
  if (outcome === "refunded") update.$set = { ...update.$set, status: "refunded", razorpayPaymentId: paymentEntity.payment_id || paymentEntity.id };
  if (outcome === "success") update.$set = { ...update.$set, status: "success", razorpayPaymentId: paymentEntity.id };
  return Payment.findOneAndUpdate(lookup, update, { new: true }).lean();
}

export async function processRazorpayWebhook({ rawBody, signature, eventIdHeader }) {
  if (!rawBody || !signature) throw new AppError("Invalid payment webhook.", 400);
  let event;
  try { event = JSON.parse(rawBody); } catch { throw new AppError("Invalid payment webhook JSON.", 400); }
  const eventId = normalizeProviderEventId({ headerId: eventIdHeader, rawBody });
  const eventTime = occurredAt(event);
  await connectDb();
  const claim = await claimEvent("razorpay", eventId, event.event || "unknown", rawBody, eventTime);
  if (claim.replayed) return { received: true, replayed: true, eventId };
  try {
    const subscriptionEntity = event.payload?.subscription?.entity;
    const paymentEntity = event.payload?.payment?.entity;
    const userId = subscriptionEntity?.notes?.userId || paymentEntity?.notes?.userId;
    let subscription = null;
    if (subscriptionEntity?.id) subscription = await Subscription.findOne({ provider: "razorpay", providerSubscriptionId: subscriptionEntity.id });
    if (subscription && !shouldApplyProviderEvent(subscription.lastProviderEventAt, eventTime)) {
      claim.event.status = "ignored"; claim.event.processedAt = new Date(); claim.event.userId = subscription.userId; await claim.event.save();
      return { received: true, ignored: true, reason: "out_of_order", eventId };
    }
    const transactionId = paymentEntity?.id || subscriptionEntity?.id;
    const reconciledPayment = await reconcilePaymentEvent({ event, paymentEntity, userId });
    if (userId && transactionId) {
      await PaymentHistory.updateOne(
        { userId, transactionId, event: event.event },
        { $setOnInsert: { userId, event: event.event, status: paymentEntity?.status || subscriptionEntity?.status, transactionId, payload: event } },
        { upsert: true }
      );
    }
    if (subscriptionEntity && subscription) {
      const nextStatus = statusMap[subscriptionEntity.status] || "pending";
      const periodEnd = subscriptionEntity.current_end ? new Date(subscriptionEntity.current_end * 1000) : undefined;
      subscription.status = nextStatus;
      subscription.renewalDate = periodEnd;
      subscription.expiryDate = periodEnd;
      subscription.lastProviderEventAt = eventTime;
      subscription.metadata = subscriptionEntity;
      await subscription.save();
      const active = subscriptionAccessStatus(nextStatus, periodEnd);
      await User.findByIdAndUpdate(subscription.userId, { $set: { "subscription.planKey": active ? "momentum_brain" : "free", "subscription.status": nextStatus, "subscription.currentPeriodEnd": periodEnd, "subscription.renewalDate": periodEnd, "subscription.razorpaySubscriptionId": subscriptionEntity.id } });
      await upsertEntitlement({ subjectType: "user", subject: subscription.userId, plan: active ? "personal_pro" : "free", source: "legacy_subscription", features: { premium: active }, limits: { aiDailyRequests: active ? null : 20 } });
      await SubscriptionHistory.updateOne({ subscriptionId: subscription._id, event: event.event, toStatus: nextStatus, "payload.id": eventId }, { $setOnInsert: { userId: subscription.userId, subscriptionId: subscription._id, event: event.event, toStatus: nextStatus, planKey: "momentum_brain", payload: { id: eventId, providerEvent: event } } }, { upsert: true });
    }
    claim.event.status = subscriptionEntity && !subscription && !reconciledPayment ? "ignored" : "succeeded";
    claim.event.userId = subscription?.userId || reconciledPayment?.userId || userId || null;
    claim.event.processedAt = new Date();
    await claim.event.save();
    return { received: true, eventId, applied: Boolean(subscription) };
  } catch (error) {
    claim.event.status = "failed"; claim.event.error = String(error.message || "Webhook processing failed").slice(0, 1000); claim.event.processedAt = new Date(); await claim.event.save();
    throw error;
  }
}
