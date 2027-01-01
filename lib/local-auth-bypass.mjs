const loopbackHosts = new Set(["localhost", "127.0.0.1", "::1", "[::1]"]);

export function hostnameFromHostHeader(hostHeader) {
  if (typeof hostHeader !== "string") return "";
  const value = hostHeader.trim();
  if (value.startsWith("[")) {
    const closingBracket = value.indexOf("]");
    return closingBracket > 1 ? value.slice(1, closingBracket).toLowerCase() : "";
  }
  return value.split(":", 1)[0].toLowerCase();
}

export function isLocalAuthBypassEnabled(hostname = "", env = process.env) {
  return env.NODE_ENV === "development" &&
    env.MOMENTUM_LOCAL_AUTH_BYPASS === "true" &&
    loopbackHosts.has(String(hostname).toLowerCase());
}
