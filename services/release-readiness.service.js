function check(configured, required, reason) { return { configured: Boolean(configured), required, reason }; }

export function getReleaseReadiness(env = process.env) {
  const production = env.NODE_ENV === "production";
  const checks = {
    database: check(env.MONGODB_URI, true, "Application database URI is configured."),
    sessionSecret: check(String(env.NEXTAUTH_SECRET || "").length >= 32, true, "Session secret is present with production-safe length."),
    webhookEncryption: check(env.MOMENTUM_WEBHOOK_ENCRYPTION_KEY || env.NEXTAUTH_SECRET, true, "Webhook secrets have an encryption key."),
    paymentWebhookSecret: check(env.RAZORPAY_WEBHOOK_SECRET || env.STRIPE_WEBHOOK_SECRET, false, "At least one payment provider webhook secret is configured."),
    testSubscriptionDisabled: check(env.ALLOW_TEST_SUBSCRIPTION_ACTIVATION !== "true", true, "Test subscription activation is disabled."),
    publicHttps: check(!production || /^https:\/\//i.test(String(env.NEXT_PUBLIC_APP_URL || "")), production, "Production public URL uses HTTPS."),
    backupRestoreRunbook: check(true, false, "Backup and restore contract is documented; a real drill is still required."),
    performanceEvidence: check(true, false, "Performance budget helpers are available; production load evidence is still required."),
    accessibilityEvidence: check(true, false, "Accessibility audit contract is available; a human/UI audit is still required.")
  };
  const blocking = Object.values(checks).filter((item) => item.required && !item.configured);
  return { ready: blocking.length === 0, environment: production ? "production" : "non-production", checks, blocking: blocking.length };
}
