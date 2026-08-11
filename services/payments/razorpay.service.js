import crypto from "crypto";
import { Buffer } from "buffer";

import { AppError } from "@/lib/errors";

const RAZORPAY_API_URL = "https://api.razorpay.com/v1";

function getCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) throw new AppError("Razorpay is not configured.", 500);
  return { keyId, keySecret };
}

async function request(path, options = {}) {
  const { keyId, keySecret } = getCredentials();
  const response = await fetch(`${RAZORPAY_API_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new AppError(data.error?.description || "Razorpay request failed.", response.status, data);
  return data;
}

export async function createRazorpayOrder({ amount, currency = "INR", receipt, notes = {} }) {
  return request("/orders", {
    method: "POST",
    body: JSON.stringify({ amount, currency, receipt, notes, payment_capture: 1 })
  });
}

export async function createRazorpaySubscription({ planId, totalCount = 120, notes = {} }) {
  return request("/subscriptions", {
    method: "POST",
    body: JSON.stringify({
      plan_id: planId,
      total_count: totalCount,
      quantity: 1,
      customer_notify: 1,
      notes
    })
  });
}

export async function cancelRazorpaySubscription(subscriptionId, cancelAtCycleEnd = true) {
  return request(`/subscriptions/${subscriptionId}/cancel`, {
    method: "POST",
    body: JSON.stringify({ cancel_at_cycle_end: cancelAtCycleEnd })
  });
}

export function verifyRazorpayPaymentSignature({ orderId, paymentId, signature }) {
  const { keySecret } = getCredentials();
  const expected = crypto.createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest("hex");
  const received = Buffer.from(signature || "");
  const expectedBuffer = Buffer.from(expected);
  return received.length === expectedBuffer.length && crypto.timingSafeEqual(expectedBuffer, received);
}

export function verifyRazorpayWebhookSignature(rawBody, signature) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) throw new AppError("Razorpay webhook secret is not configured.", 500);
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const received = Buffer.from(signature || "");
  const expectedBuffer = Buffer.from(expected);
  return received.length === expectedBuffer.length && crypto.timingSafeEqual(expectedBuffer, received);
}
