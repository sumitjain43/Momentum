import { connectDb } from "@/lib/db";
import { AuditEvent } from "@/models/AuditEvent";
import { redactObservabilityValue } from "@/lib/observability.mjs";

export async function recordAuditEvent(event) {
  await connectDb();
  return AuditEvent.create({
    actor: event.actor || null,
    workspace: event.workspace || null,
    action: event.action,
    entityType: event.entityType,
    entityId: event.entityId || null,
    requestId: event.requestId || null,
    metadata: redactObservabilityValue(event.metadata || {})
  });
}
