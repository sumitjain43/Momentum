import crypto from "node:crypto";

export function commitmentDedupeKey({ kind, statement, source = {} }) {
  const canonical = [kind, statement, source.type, source.ref || source.url || ""].map((value) => String(value || "").trim().toLowerCase()).join("|");
  return crypto.createHash("sha256").update(canonical).digest("hex");
}

export function normalizeCommitmentDraft(input = {}) {
  const statement = String(input.statement || "").trim();
  const kind = input.kind || "commitment";
  if (!statement) throw new Error("Commitment statement is required.");
  if (!["commitment", "scope_change", "follow_up", "unmet_decision"].includes(kind)) throw new Error("Unsupported commitment kind.");
  const source = {
    type: input.source?.type || "manual",
    ref: String(input.source?.ref || "").trim(),
    url: String(input.source?.url || "").trim(),
    title: String(input.source?.title || "").trim(),
    observedAt: input.source?.observedAt || null
  };
  const owner = input.owner && String(input.owner).trim() ? input.owner : null;
  const dueAt = input.dueAt ? new Date(input.dueAt) : null;
  if (dueAt && Number.isNaN(dueAt.getTime())) throw new Error("Invalid commitment deadline.");
  return {
    kind,
    statement,
    source,
    owner,
    dueAt,
    confidence: Math.min(1, Math.max(0, Number(input.confidence ?? 0.5))),
    dedupeKey: input.dedupeKey || commitmentDedupeKey({ kind, statement, source }),
    requiresReview: owner === null || dueAt === null || Boolean(input.requiresReview)
  };
}
