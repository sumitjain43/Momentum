const REQUIRED_CHECKS = Object.freeze(["keyboard", "focusVisible", "labels", "contrast", "mobile", "reducedMotion"]);

export function normalizeAccessibilityAudit(input = {}) {
  const checks = Object.fromEntries(REQUIRED_CHECKS.map((key) => [key, input.checks?.[key] === true]));
  return { version: 1, auditedAt: input.auditedAt ? new Date(input.auditedAt).toISOString() : null, checks, notes: String(input.notes || "").trim().slice(0, 1000) };
}

export function isAccessibleRelease(audit = {}) {
  return REQUIRED_CHECKS.every((key) => audit.checks?.[key] === true);
}

export { REQUIRED_CHECKS };
