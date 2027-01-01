import crypto from "node:crypto";

const INGESTION_PROVIDERS = new Set(["email", "chat", "meeting"]);
const sourceMap = { email: "api", chat: "api", meeting: "api" };

export function normalizeIngestionEvent(input = {}) {
  const provider = String(input.provider || "").trim();
  if (!INGESTION_PROVIDERS.has(provider)) throw new Error("Only email, chat, and meeting events can be ingested.");
  const externalId = String(input.externalId || "").trim();
  const content = String(input.content || "").trim();
  if (!externalId || !content) throw new Error("Ingestion events require externalId and content.");
  const occurredAt = input.occurredAt ? new Date(input.occurredAt) : new Date();
  if (Number.isNaN(occurredAt.getTime())) throw new Error("Ingestion occurredAt must be a valid date.");
  return {
    provider,
    externalId: externalId.slice(0, 300),
    threadId: String(input.threadId || "").trim().slice(0, 300),
    title: String(input.title || "").trim().slice(0, 240),
    content: content.slice(0, 10000),
    occurredAt,
    source: sourceMap[provider],
    sender: String(input.sender || "").trim().slice(0, 320),
    url: String(input.url || "").trim().slice(0, 2000)
  };
}

export function ingestionDedupeKey({ workspaceId, connectorId, provider, externalId }) {
  return crypto.createHash("sha256").update([workspaceId, connectorId, provider, externalId].map((value) => String(value || "")).join(":"), "utf8").digest("hex");
}

export function ingestionMetadata(event) {
  return { provider: event.provider, externalId: event.externalId, threadId: event.threadId, occurredAt: event.occurredAt.toISOString(), sender: event.sender, url: event.url };
}
