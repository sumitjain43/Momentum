import crypto from "node:crypto";
import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { DeveloperApiKey } from "@/models/DeveloperApiKey";
import { DeveloperWebhook } from "@/models/DeveloperWebhook";
import { DeveloperWebhookDelivery } from "@/models/DeveloperWebhookDelivery";
import { decryptSecret, encryptSecret, hashSecret, newSecret, retryDelayMs, safeEqual, signWebhookPayload, validateWebhookUrl } from "@/lib/developer-api.mjs";
import { buildWebhookEnvelope, deliveryCanRetry, MAX_WEBHOOK_DELIVERY_ATTEMPTS } from "@/lib/webhook-delivery.mjs";
import { rateLimit } from "@/lib/middleware/api";

export async function createDeveloperApiKey(user, input = {}) {
  const name = String(input.name || "").trim(); if (!name) throw new AppError("API key name is required.", 422);
  const secret = newSecret(); const prefix = `mk_${crypto.randomBytes(6).toString("hex")}`; await connectDb();
  const key = await DeveloperApiKey.create({ user, name, prefix, secretHash: hashSecret(secret), scopes: Array.isArray(input.scopes) ? input.scopes.filter((scope) => ["read", "write", "webhooks"].includes(scope)) : ["read"] });
  return { id: String(key._id), name, scopes: key.scopes, token: `${prefix}.${secret}` };
}

export async function authenticateDeveloperRequestDetails(request, requiredScope = "read") {
  const header = request.headers.get("authorization") || ""; const token = header.startsWith("Bearer ") ? header.slice(7).trim() : ""; const [prefix, secret] = token.split(".");
  if (!prefix || !secret) throw new AppError("Developer API authentication required.", 401);
  rateLimit(request, `developer-api:${prefix}`, 120, 60_000);
  await connectDb(); const key = await DeveloperApiKey.findOne({ prefix, status: "active" }).select("+secretHash user scopes expiresAt");
  if (!key || (key.expiresAt && key.expiresAt <= new Date()) || !key.scopes.includes(requiredScope) || !safeEqual(key.secretHash, hashSecret(secret))) throw new AppError("Invalid or insufficient developer API key.", 403);
  key.lastUsedAt = new Date(); await key.save(); return { userId: String(key.user), keyId: String(key._id), scopes: key.scopes };
}

export async function authenticateDeveloperRequest(request, requiredScope = "read", returnDetails = false) {
  const details = await authenticateDeveloperRequestDetails(request, requiredScope);
  return returnDetails ? details : details.userId;
}

export async function listDeveloperApiKeys(user) {
  await connectDb();
  return DeveloperApiKey.find({ user }).select("name prefix scopes status lastUsedAt expiresAt createdAt").sort({ createdAt: -1 }).lean();
}

export async function listDeveloperWebhooks(user) {
  await connectDb();
  return DeveloperWebhook.find({ user }).select("url eventTypes status failureCount lastDeliveredAt createdAt").sort({ createdAt: -1 }).lean();
}

export async function createDeveloperWebhook(user, input = {}) {
  let url; try { url = validateWebhookUrl(input.url); } catch (error) { throw new AppError(error.message, 422); }
  const secret = newSecret(); await connectDb(); const webhook = await DeveloperWebhook.create({ user, url, eventTypes: Array.isArray(input.eventTypes) ? input.eventTypes.map(String).slice(0, 50) : [] , secretHash: hashSecret(secret), secretCiphertext: encryptSecret(secret) });
  return { id: String(webhook._id), url, secret };
}

export async function revokeDeveloperApiKey(user, id) {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("API key not found.", 404);
  await connectDb();
  const key = await DeveloperApiKey.findOneAndUpdate({ _id: id, user, status: "active" }, { $set: { status: "revoked" } }, { new: true }).select("_id status").lean();
  if (!key) throw new AppError("API key not found.", 404);
  return key;
}

export async function revokeDeveloperWebhook(user, id) {
  if (!mongoose.Types.ObjectId.isValid(id)) throw new AppError("Webhook not found.", 404);
  await connectDb();
  const webhook = await DeveloperWebhook.findOneAndUpdate({ _id: id, user, status: "active" }, { $set: { status: "revoked" } }, { new: true }).select("_id status").lean();
  if (!webhook) throw new AppError("Webhook not found.", 404);
  return webhook;
}

export async function queueDeveloperWebhook(user, webhookId, eventType, payload, eventId = crypto.randomUUID()) {
  if (!mongoose.Types.ObjectId.isValid(webhookId)) throw new AppError("Webhook not found.", 404);
  await connectDb();
  const webhook = await DeveloperWebhook.findOne({ _id: webhookId, user, status: "active" }).select("eventTypes +secretCiphertext");
  if (!webhook) throw new AppError("Webhook not found.", 404);
  if (webhook.eventTypes.length && !webhook.eventTypes.includes(eventType)) return { skipped: true, reason: "event_not_subscribed" };
  const createdTimestamp = Math.floor(Date.now() / 1000);
  const body = JSON.stringify(buildWebhookEnvelope({ eventId, eventType, payload }));
  try {
    const delivery = await DeveloperWebhookDelivery.create({ webhook: webhook._id, user, eventId: String(eventId), eventType: String(eventType), body, createdTimestamp });
    return { deliveryId: String(delivery._id), eventId: delivery.eventId, queued: true, replayed: false };
  } catch (error) {
    if (error.code !== 11000) throw error;
    const delivery = await DeveloperWebhookDelivery.findOne({ webhook: webhook._id, eventId: String(eventId) }).select("_id eventId status").lean();
    return { deliveryId: String(delivery._id), eventId: delivery.eventId, queued: delivery.status !== "delivered", replayed: true, status: delivery.status };
  }
}

export async function claimDeveloperWebhookDelivery(deliveryId, workerId = crypto.randomUUID(), now = new Date()) {
  await connectDb();
  return DeveloperWebhookDelivery.findOneAndUpdate(
    { _id: deliveryId, status: { $in: ["queued", "failed"] }, nextAttemptAt: { $lte: now }, attempts: { $lt: MAX_WEBHOOK_DELIVERY_ATTEMPTS } },
    { $set: { status: "delivering", workerId }, $inc: { attempts: 1 } },
    { new: true }
  ).lean();
}

export async function deliverClaimedDeveloperWebhook(deliveryId) {
  await connectDb();
  const delivery = await DeveloperWebhookDelivery.findOne({ _id: deliveryId, status: "delivering" }).lean();
  if (!delivery) throw new AppError("Webhook delivery is not claimable.", 409);
  const webhook = await DeveloperWebhook.findOne({ _id: delivery.webhook, status: "active" }).select("url +secretCiphertext").lean();
  if (!webhook) {
    await DeveloperWebhookDelivery.updateOne({ _id: delivery._id }, { $set: { status: "failed", lastError: "Webhook revoked or unavailable." } });
    return { delivered: false, status: "failed", attempts: delivery.attempts };
  }
  const { timestamp, signature } = signWebhookPayload(decryptSecret(webhook.secretCiphertext), delivery.body, delivery.createdTimestamp);
  let response = null; let errorMessage = "";
  const controller = new globalThis.AbortController();
  const timeout = globalThis.setTimeout(() => controller.abort(), 8_000);
  try {
    response = await fetch(webhook.url, { method: "POST", headers: { "Content-Type": "application/json", "X-Momentum-Webhook-Event-Id": delivery.eventId, "X-Momentum-Webhook-Timestamp": String(timestamp), "X-Momentum-Webhook-Signature": signature }, body: delivery.body, signal: controller.signal });
  } catch (error) { errorMessage = String(error?.message || "Webhook request failed").slice(0, 1000); }
  finally { globalThis.clearTimeout(timeout); }
  const statusCode = response?.status || null;
  if (response?.ok) {
    await Promise.all([
      DeveloperWebhookDelivery.updateOne({ _id: delivery._id }, { $set: { status: "delivered", deliveredAt: new Date(), responseStatus: statusCode, lastError: "" } }),
      DeveloperWebhook.updateOne({ _id: webhook._id }, { $set: { failureCount: 0, lastDeliveredAt: new Date() } })
    ]);
    return { delivered: true, status: statusCode, attempts: delivery.attempts };
  }
  errorMessage = errorMessage || `Webhook returned HTTP ${statusCode || "no response"}`;
  const canRetry = deliveryCanRetry(statusCode, delivery.attempts);
  await DeveloperWebhookDelivery.updateOne({ _id: delivery._id }, { $set: { status: "failed", nextAttemptAt: new Date(Date.now() + retryDelayMs(delivery.attempts, 200, 30_000)), responseStatus: statusCode, lastError: errorMessage } });
  await DeveloperWebhook.updateOne({ _id: webhook._id }, { $inc: { failureCount: 1 } });
  return { delivered: false, status: statusCode, attempts: delivery.attempts, retryable: canRetry };
}

export async function deliverDeveloperWebhook(user, webhookId, eventType, payload, eventId) {
  const queued = await queueDeveloperWebhook(user, webhookId, eventType, payload, eventId);
  if (queued.skipped || queued.replayed && queued.status === "delivered") return queued;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const claim = await claimDeveloperWebhookDelivery(queued.deliveryId, `inline-${crypto.randomUUID()}`, new Date(Date.now() + 60_000));
    if (!claim) break;
    const result = await deliverClaimedDeveloperWebhook(queued.deliveryId);
    if (result.delivered) return result;
    if (!result.retryable) break;
    await DeveloperWebhookDelivery.updateOne({ _id: queued.deliveryId }, { $set: { nextAttemptAt: new Date() } });
  }
  throw new AppError("Webhook delivery queued for retry.", 202, { deliveryId: queued.deliveryId });
}
