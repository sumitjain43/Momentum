function assertAcyclic(nodes) {
  const byId = new Map(nodes.map((node) => [node.clientId, node]));
  const visiting = new Set(); const visited = new Set();
  function visit(id) {
    if (!byId.has(id)) throw new Error(`Unknown milestone dependency: ${id}`);
    if (visiting.has(id)) throw new Error("Milestone dependencies must be acyclic.");
    if (visited.has(id)) return;
    visiting.add(id); (byId.get(id).dependsOn || []).forEach(visit); visiting.delete(id); visited.add(id);
  }
  nodes.forEach((node) => visit(node.clientId));
}

export function buildGoalArchitectDraft(input = {}) {
  const goal = String(input.goal || "").trim();
  if (!goal) throw new Error("Goal is required.");
  const milestones = (Array.isArray(input.milestones) ? input.milestones : []).map((node, index) => ({
    clientId: String(node.clientId || `milestone-${index + 1}`),
    title: String(node.title || "").trim(),
    description: String(node.description || "").trim(),
    estimateMin: Math.max(0, Number(node.estimateMin) || 0),
    dueAt: node.dueAt ? new Date(node.dueAt) : null,
    dependsOn: Array.isArray(node.dependsOn) ? node.dependsOn.map(String) : [],
    selected: node.selected !== false,
    sourceRefs: Array.isArray(node.sourceRefs) ? node.sourceRefs.map(String) : []
  }));
  if (milestones.some((node) => !node.title)) throw new Error("Each milestone requires a title.");
  if (milestones.some((node) => node.dueAt && Number.isNaN(node.dueAt.getTime()))) throw new Error("Invalid milestone date.");
  assertAcyclic(milestones);
  return {
    goal,
    constraints: Array.isArray(input.constraints) ? input.constraints.map(String) : [],
    outcomes: Array.isArray(input.outcomes) ? input.outcomes.map(String) : [],
    milestones,
    questions: Array.isArray(input.questions) ? input.questions.map(String) : [],
    resources: Array.isArray(input.resources) ? input.resources.map((resource) => ({ url: String(resource?.url || ""), title: String(resource?.title || ""), sourceDate: resource?.sourceDate ? new Date(resource.sourceDate) : null })).filter((resource) => resource.url) : []
  };
}

export { assertAcyclic };
