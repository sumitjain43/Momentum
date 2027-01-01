const SECRET_PATTERNS = Object.freeze([
  { type: "private_key", pattern: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/i },
  { type: "provider_secret", pattern: /(?:razorpay|stripe|webhook|api)[_-]?(?:secret|key)\s*[:=]\s*["']?[A-Za-z0-9_-]{16,}/i },
  { type: "bearer_token", pattern: new RegExp("bearer\\s+[A-Za-z0-9._~+/-]{20,}", "i") }
]);

export function scanTextForSecrets(text = "") {
  const value = String(text);
  return SECRET_PATTERNS.filter(({ pattern }) => pattern.test(value)).map(({ type }) => ({ type, severity: "high" }));
}

export function productionSecurityContract(env = process.env) {
  const checks = {
    testActivationOff: env.ALLOW_TEST_SUBSCRIPTION_ACTIVATION !== "true",
    sessionSecretLength: String(env.NEXTAUTH_SECRET || "").length >= 32,
    paymentWebhookConfigured: Boolean(env.RAZORPAY_WEBHOOK_SECRET || env.STRIPE_WEBHOOK_SECRET),
    appHttps: env.NODE_ENV !== "production" || /^https:\/\//i.test(String(env.NEXT_PUBLIC_APP_URL || ""))
  };
  return { checks, safe: Object.values(checks).every(Boolean) };
}
