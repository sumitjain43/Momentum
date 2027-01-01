import crypto from "node:crypto";

export const connectorOAuthProviders = Object.freeze({
  google_calendar: { authorizationUrl: "https://accounts.google.com/o/oauth2/v2/auth", defaultScopes: ["calendar.read", "calendar.freebusy"] },
  github: { authorizationUrl: "https://github.com/login/oauth/authorize", defaultScopes: ["repo.read"] },
  linear: { authorizationUrl: "https://linear.app/oauth/authorize", defaultScopes: ["issues.read"] }
});

function signingKey(secret) { return crypto.createHash("sha256").update(String(secret || "development-only-key")).digest(); }
function encode(value) { return globalThis.Buffer.from(JSON.stringify(value)).toString("base64url"); }
function decode(value) { return JSON.parse(globalThis.Buffer.from(String(value), "base64url").toString("utf8")); }

export function createConnectorOAuthState({ workspaceId, userId, provider, redirectUri, nonce = crypto.randomUUID(), issuedAt = Date.now() }, secret = process.env.NEXTAUTH_SECRET) {
  if (!connectorOAuthProviders[provider]) throw new Error("Unsupported connector OAuth provider.");
  const payload = { workspaceId: String(workspaceId), userId: String(userId), provider, redirectUri: String(redirectUri || ""), nonce, issuedAt };
  const encoded = encode(payload);
  const signature = crypto.createHmac("sha256", signingKey(secret)).update(encoded).digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifyConnectorOAuthState(state, secret = process.env.NEXTAUTH_SECRET, now = Date.now(), maxAgeMs = 10 * 60 * 1000) {
  const [encoded, signature] = String(state || "").split(".");
  if (!encoded || !signature) throw new Error("Invalid connector OAuth state.");
  const expected = crypto.createHmac("sha256", signingKey(secret)).update(encoded).digest("base64url");
  if (signature.length !== expected.length || !crypto.timingSafeEqual(globalThis.Buffer.from(signature), globalThis.Buffer.from(expected))) throw new Error("Invalid connector OAuth state.");
  const payload = decode(encoded);
  if (!payload.issuedAt || now - Number(payload.issuedAt) > maxAgeMs || now + maxAgeMs < Number(payload.issuedAt)) throw new Error("Expired connector OAuth state.");
  if (!connectorOAuthProviders[payload.provider]) throw new Error("Unsupported connector OAuth provider.");
  return payload;
}

export function buildConnectorAuthorizationUrl(provider, state, clientId, scopes = connectorOAuthProviders[provider]?.defaultScopes) {
  const config = connectorOAuthProviders[provider];
  if (!config) throw new Error("Unsupported connector OAuth provider.");
  if (!clientId) return null;
  const url = new globalThis.URL(config.authorizationUrl);
  url.searchParams.set("client_id", String(clientId));
  url.searchParams.set("state", String(state));
  url.searchParams.set("scope", scopes.join(" "));
  if (provider === "google_calendar") url.searchParams.set("access_type", "offline");
  return url.toString();
}

export function normalizeConnectorOAuthCallback({ provider, code, state }) {
  if (!connectorOAuthProviders[provider] || !String(code || "").trim() || !String(state || "").trim()) throw new Error("Invalid connector OAuth callback.");
  return { provider, code: String(code).trim(), state: String(state).trim() };
}
