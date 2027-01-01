const SENSITIVE_KEYS = /token|secret|password|authorization|cookie|signature|rawpayload|ciphertext|apikey|api_key/i;

export function redactObservabilityValue(value, depth = 0) {
  if (depth > 5) return "[truncated]";
  if (Array.isArray(value)) return value.slice(0, 50).map((item) => redactObservabilityValue(item, depth + 1));
  if (!value || typeof value !== "object") return typeof value === "string" && value.length > 1000 ? `${value.slice(0, 1000)}…` : value;
  return Object.fromEntries(Object.entries(value).slice(0, 100).map(([key, item]) => [key, SENSITIVE_KEYS.test(key) ? "[redacted]" : redactObservabilityValue(item, depth + 1)]));
}

export function safeMetricEvent({ name, requestId = null, workspaceKind = null, status = "success", durationMs = null, properties = {} } = {}) {
  return {
    name: String(name || "unknown").slice(0, 100),
    requestId: requestId ? String(requestId).slice(0, 120) : null,
    workspaceKind: workspaceKind ? String(workspaceKind).slice(0, 40) : null,
    status: String(status).slice(0, 40),
    durationMs: Number.isFinite(Number(durationMs)) ? Math.max(0, Number(durationMs)) : null,
    properties: redactObservabilityValue(properties)
  };
}
