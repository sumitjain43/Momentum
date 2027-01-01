const PAYMENT_EVENT_OUTCOMES = Object.freeze({
  failed: "failed",
  refunded: "refunded",
  charged: "success",
  authorized: "pending",
  captured: "success"
});

export function paymentEventOutcome(eventName = "", paymentStatus = "") {
  const value = `${eventName} ${paymentStatus}`.toLowerCase();
  if (value.includes("refund")) return PAYMENT_EVENT_OUTCOMES.refunded;
  if (value.includes("fail") || value.includes("declin") || value.includes("cancel")) return PAYMENT_EVENT_OUTCOMES.failed;
  if (value.includes("captur") || value.includes("charg") || value.includes("success")) return PAYMENT_EVENT_OUTCOMES.success;
  if (value.includes("authoriz") || value.includes("pend")) return PAYMENT_EVENT_OUTCOMES.pending;
  return "unknown";
}

export function paymentEntityReference(entity = {}) {
  return String(entity.id || entity.payment_id || entity.order_id || "").trim() || null;
}

export function refundKeepsSubscriptionAccess(subscription = {}) {
  return ["active", "trial"].includes(subscription.status) && !subscription.cancelAtPeriodEnd;
}

export function supportCaseKey({ userId, reason, providerReference }) {
  return [userId, reason, providerReference || "none"].map((part) => String(part || "").trim()).join(":").slice(0, 300);
}

export { PAYMENT_EVENT_OUTCOMES };
