export function normalizeDecisionDraft(input = {}) {
  const question = String(input.question || "").trim();
  if (!question) throw new Error("Decision question is required.");
  const options = Array.isArray(input.options) ? input.options.map((option) => ({
    label: String(option?.label || "").trim(),
    pros: Array.isArray(option?.pros) ? option.pros.map(String) : [],
    cons: Array.isArray(option?.cons) ? option.cons.map(String) : [],
    selected: Boolean(option?.selected)
  })).filter((option) => option.label) : [];
  const reviewDate = input.reviewDate ? new Date(input.reviewDate) : null;
  if (reviewDate && Number.isNaN(reviewDate.getTime())) throw new Error("Invalid decision review date.");
  return {
    question,
    options,
    decision: String(input.decision || "").trim(),
    rationale: String(input.rationale || "").trim(),
    owner: input.owner || null,
    evidence: Array.isArray(input.evidence) ? input.evidence.map(String).slice(0, 50) : [],
    followUp: String(input.followUp || "").trim(),
    reviewDate
  };
}

export function canFinalizeDecision(entry) {
  return Boolean(entry?.question?.trim() && entry?.decision?.trim() && entry?.rationale?.trim());
}
