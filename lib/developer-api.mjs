import crypto from "node:crypto";
import { Buffer } from "node:buffer";

export function newSecret(size = 24) { return crypto.randomBytes(size).toString("base64url"); }
export function hashSecret(secret) { return crypto.createHash("sha256").update(String(secret)).digest("hex"); }
function encryptionKey() { return crypto.createHash("sha256").update(String(process.env.MOMENTUM_WEBHOOK_ENCRYPTION_KEY || process.env.NEXTAUTH_SECRET || "development-only-key")).digest(); }
export function encryptSecret(secret) { const iv = crypto.randomBytes(12); const cipher = crypto.createCipheriv("aes-256-gcm", encryptionKey(), iv); const ciphertext = Buffer.concat([cipher.update(String(secret), "utf8"), cipher.final()]); return `${iv.toString("base64url")}.${cipher.getAuthTag().toString("base64url")}.${ciphertext.toString("base64url")}`; }
export function decryptSecret(value) { const [ivValue, tagValue, ciphertextValue] = String(value || "").split("."); const decipher = crypto.createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(ivValue, "base64url")); decipher.setAuthTag(Buffer.from(tagValue, "base64url")); return Buffer.concat([decipher.update(Buffer.from(ciphertextValue, "base64url")), decipher.final()]).toString("utf8"); }
export function safeEqual(left, right) { const a = Buffer.from(String(left)); const b = Buffer.from(String(right)); return a.length === b.length && crypto.timingSafeEqual(a, b); }
export function signWebhookPayload(secret, body, timestamp = Math.floor(Date.now() / 1000)) { const payload = `${timestamp}.${body}`; return { timestamp, signature: `sha256=${crypto.createHmac("sha256", secret).update(payload).digest("hex")}` }; }
export function verifyWebhookSignature(secret, body, timestamp, signature, toleranceSeconds = 300, now = Math.floor(Date.now() / 1000)) { if (Math.abs(now - Number(timestamp)) > toleranceSeconds) return false; const expected = signWebhookPayload(secret, body, Number(timestamp)).signature; return safeEqual(expected, signature); }
export function retryDelayMs(attempt, baseMs = 250, maxMs = 5000) { return Math.min(maxMs, baseMs * (2 ** Math.max(0, Number(attempt) || 0))); }

export function validateWebhookUrl(value) {
  let url;
  try { url = new globalThis.URL(String(value || "")); } catch { throw new Error("Webhook URL must be valid HTTPS."); }
  const hostname = url.hostname.toLowerCase();
  const privateIp = /^(localhost|127\.|0\.|10\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[0-1])\.|\[?::1\]?)/i.test(hostname);
  if (url.protocol !== "https:" || privateIp) throw new Error("Webhook URL must use a public HTTPS destination.");
  return url.toString();
}
