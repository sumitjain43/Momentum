const DEFAULT_BUDGETS = Object.freeze({ readMs: 500, writeMs: 800, aiMs: 30_000 });

export function percentile(values = [], percentile = 0.95) {
  const sorted = values.map(Number).filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return null;
  const index = Math.min(sorted.length - 1, Math.ceil(sorted.length * percentile) - 1);
  return sorted[index];
}

export function summarizePerformance(samples = [], budgets = DEFAULT_BUDGETS) {
  const groups = {};
  for (const sample of samples) {
    const kind = String(sample.kind || "read");
    if (!groups[kind]) groups[kind] = [];
    groups[kind].push(Number(sample.latencyMs));
  }
  const summary = Object.fromEntries(Object.entries(groups).map(([kind, values]) => {
    const p95Ms = percentile(values);
    const budgetMs = Number(budgets[`${kind}Ms`] ?? budgets.readMs);
    return [kind, { sampleCount: values.length, p95Ms, budgetMs, withinBudget: p95Ms === null || p95Ms <= budgetMs }];
  }));
  return { summary, withinBudgets: Object.values(summary).every((value) => value.withinBudget) };
}

export { DEFAULT_BUDGETS };
