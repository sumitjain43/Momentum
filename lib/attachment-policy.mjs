const MAX_ATTACHMENT_BYTES = 25_000_000;

const allowedTypes = new Set([
  "application/pdf",
  "text/plain",
  "text/csv",
  "text/markdown",
  "image/jpeg",
  "image/png",
  "image/webp",
  "audio/mpeg",
  "audio/wav",
  "video/mp4"
]);

export function validateAttachmentMetadata(input = {}) {
  const name = String(input.name || "").trim();
  const url = String(input.url || "").trim();
  const type = String(input.type || "link").trim().toLowerCase();
  const size = Number(input.size || 0);
  if (!name || name.length > 180) throw new Error("Attachment name is required and must be at most 180 characters.");
  if (!url) throw new Error("Attachment URL is required.");
  let parsed;
  try { parsed = new globalThis.URL(url); } catch { throw new Error("Attachment URL must be valid."); }
  if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error("Attachment URL must use HTTP or HTTPS.");
  if (!Number.isFinite(size) || size < 0 || size > MAX_ATTACHMENT_BYTES) throw new Error("Attachment exceeds the 25 MB limit.");
  if (type !== "link" && !allowedTypes.has(type)) throw new Error("Attachment type is not allowed.");
  return { name, url, type, size };
}

export function sanitizeAttachments(attachments) {
  if (attachments === undefined) return undefined;
  if (!Array.isArray(attachments) || attachments.length > 20) throw new Error("A task can have at most 20 attachments.");
  return attachments.map(validateAttachmentMetadata);
}

export function isAllowedUpload({ type = "document", contentType = "", size = 0 } = {}) {
  const normalizedType = String(contentType).toLowerCase();
  const allowed = type === "profileImage" || type === "coverImage"
    ? new Set(["image/jpeg", "image/png", "image/webp"])
    : allowedTypes;
  return Number(size) >= 0 && Number(size) <= MAX_ATTACHMENT_BYTES && allowed.has(normalizedType);
}

export { MAX_ATTACHMENT_BYTES, allowedTypes };
