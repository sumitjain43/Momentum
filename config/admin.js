export function isConfiguredAdminEmail(email) {
  const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return Boolean(configuredEmail && typeof email === "string" && email.trim().toLowerCase() === configuredEmail);
}
