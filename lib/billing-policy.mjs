import crypto from "node:crypto";

export const BILLING_PLANS = Object.freeze({
  free: { key: "free", seats: 1, aiDailyRequests: 20, paid: false },
  personal_pro: { key: "personal_pro", seats: 1, aiDailyRequests: null, paid: true },
  business_team: { key: "business_team", seats: 5, aiDailyRequests: 200, paid: true },
  business_scale: { key: "business_scale", seats: 25, aiDailyRequests: 1000, paid: true }
});

export const PROVIDER_STATUS_ORDER = Object.freeze({ pending: 10, trial: 20, active: 30, paused: 40, cancelled: 50, expired: 60, failed: 70 });

export function billingPlan(planKey) {
  return BILLING_PLANS[planKey] || BILLING_PLANS.free;
}

export function normalizeProviderEventId({ headerId, rawBody }) {
  const explicit = String(headerId || "").trim();
  if (explicit) return explicit.slice(0, 300);
  return `body:${crypto.createHash("sha256").update(String(rawBody || "")).digest("hex")}`;
}

export function shouldApplyProviderEvent(lastOccurredAt, nextOccurredAt) {
  if (!lastOccurredAt || !nextOccurredAt) return true;
  return new Date(nextOccurredAt).getTime() >= new Date(lastOccurredAt).getTime();
}

export function subscriptionAccessStatus(status, periodEnd, now = new Date()) {
  if (!["active", "trial"].includes(status)) return false;
  return !periodEnd || new Date(periodEnd) > now;
}

export function seatLimitAllows(activeSeats, requestedSeats, limit) {
  return Number(activeSeats) + Number(requestedSeats) <= Number(limit);
}
