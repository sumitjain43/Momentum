export const connectorScopes = Object.freeze({
  google_calendar: ["calendar.read", "calendar.freebusy"],
  github: ["repo.read"],
  linear: ["issues.read"],
  email: ["metadata.read"],
  chat: ["metadata.read"],
  meeting: ["metadata.read"],
  browser: ["capture.write"]
});

export function normalizeConnectorSnapshot(input = {}) {
  const entityType = String(input.entityType || "").trim();
  const providerId = String(input.providerId || "").trim();
  if (!entityType || entityType.length > 100 || !providerId || providerId.length > 300) throw new Error("Connector entity identity is required.");
  if (input.resourceId && !/^[a-f\d]{24}$/i.test(String(input.resourceId))) throw new Error("Connector resource ID is invalid.");
  return { entityType, providerId, resourceId: input.resourceId || null, upstreamVersion: String(input.upstreamVersion || ""), upstreamUrl: String(input.upstreamUrl || "") };
}

export function resolveConnectorVersion(existingVersion, incomingVersion, previousVersion) {
  const current = String(existingVersion || "");
  const incoming = String(incomingVersion || "");
  const previous = previousVersion == null ? null : String(previousVersion);
  if (!current || current === incoming || (previous !== null && current === previous)) return { status: "synced" };
  return { status: "conflict", reason: "upstream_changed_since_last_read" };
}

export function retryDelayMs(attempt, baseMs = 250, maxMs = 5000) {
  return Math.min(maxMs, baseMs * (2 ** Math.max(0, Number(attempt) || 0)));
}
