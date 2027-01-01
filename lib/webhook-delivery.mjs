export const MAX_WEBHOOK_DELIVERY_ATTEMPTS = 5;

export function buildWebhookEnvelope({ eventId, eventType, payload, createdAt = new Date() }) {
  if (!String(eventId || "").trim() || !String(eventType || "").trim()) throw new Error("Webhook event id and type are required.");
  return {
    id: String(eventId),
    type: String(eventType),
    createdAt: new Date(createdAt).toISOString(),
    data: payload ?? null
  };
}

export function deliveryCanRetry(status, attempts, maxAttempts = MAX_WEBHOOK_DELIVERY_ATTEMPTS) {
  const code = Number(status);
  const nonRetryableClientError = code >= 400 && code < 500 && code !== 408 && code !== 409 && code !== 425 && code !== 429;
  return !nonRetryableClientError && Number(attempts) < maxAttempts;
}
