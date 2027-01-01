export function classifyOwnership(record, { userField = "user", workspaceField = "workspace" } = {}) {
  const hasUser = Boolean(record?.[userField]);
  const hasWorkspace = Boolean(record?.[workspaceField]);
  if (hasUser && hasWorkspace) return "mapped";
  if (hasUser) return "needs_workspace_backfill";
  return "orphaned";
}

export function summarizeOwnership(records, options) {
  return records.reduce((summary, record) => {
    const state = classifyOwnership(record, options);
    summary[state] = (summary[state] || 0) + 1;
    return summary;
  }, { mapped: 0, needs_workspace_backfill: 0, orphaned: 0 });
}

export function isIdempotentBackfillUpdate(record, workspaceId, options) {
  const workspaceField = options?.workspaceField || "workspace";
  return Boolean(record?.[workspaceField]) && String(record[workspaceField]) === String(workspaceId);
}

export function buildOwnershipBackfillPlan(records, workspaceByUser, options = {}) {
  const userField = options.userField || "user";
  const workspaceField = options.workspaceField || "workspace";
  return records
    .filter((record) => record?.[userField] && !record?.[workspaceField] && workspaceByUser?.[String(record[userField])])
    .map((record) => ({
      id: String(record._id),
      workspace: String(workspaceByUser[String(record[userField])]),
      previousWorkspace: record[workspaceField] || null
    }));
}

export function rollbackOwnershipBackfill(records, plan, options = {}) {
  const workspaceField = options.workspaceField || "workspace";
  const updates = new Map((plan || []).map((item) => [String(item.id), item]));
  return records.map((record) => {
    const update = updates.get(String(record?._id));
    if (!update || String(record?.[workspaceField] || "") !== update.workspace) return record;
    const restored = { ...record };
    if (update.previousWorkspace) restored[workspaceField] = update.previousWorkspace;
    else delete restored[workspaceField];
    return restored;
  });
}
