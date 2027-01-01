import { connectDb } from "@/lib/db";
import { AppError } from "@/lib/errors";
import { ConsentRecord } from "@/models/ConsentRecord";
import { recordAuditEvent } from "@/services/audit-event.service";

const purposes = new Set(["ai_processing", "analytics", "marketing", "connector"]);

export async function setConsent(user, { purpose, version, granted, source = "settings" }) {
  if (!purposes.has(purpose) || !version || typeof granted !== "boolean") throw new AppError("Invalid consent details.", 422);
  await connectDb();
  const item = await ConsentRecord.findOneAndUpdate(
    { user, purpose },
    { $set: { version, status: granted ? "granted" : "revoked", source, ...(granted ? { grantedAt: new Date(), revokedAt: null } : { revokedAt: new Date() }) } },
    { new: true, upsert: true, setDefaultsOnInsert: true, runValidators: true }
  ).lean();
  await recordAuditEvent({ actor: user, action: `consent.${granted ? "granted" : "revoked"}`, entityType: "consent", entityId: item._id, metadata: { purpose, version } });
  return item;
}

export async function listConsent(user) {
  await connectDb();
  return ConsentRecord.find({ user }).sort({ purpose: 1 }).lean();
}
