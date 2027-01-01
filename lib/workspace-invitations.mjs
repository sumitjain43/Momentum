import crypto from "node:crypto";

export function createInvitationToken() {
  const token = crypto.randomBytes(32).toString("hex");
  return { token, tokenHash: hashInvitationToken(token) };
}

export function hashInvitationToken(token) {
  return crypto.createHash("sha256").update(String(token)).digest("hex");
}

export function invitationIsUsable(invitation, now = new Date()) {
  return Boolean(
    invitation &&
      invitation.status === "pending" &&
      invitation.expiresAt &&
      new Date(invitation.expiresAt).getTime() > new Date(now).getTime()
  );
}
