const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 };

function minutes(task) { return Math.max(15, Number(task.estimateMin ?? task.estimatedDuration ?? 30) || 30); }

function cloneTasks(tasks = []) { return tasks.map((task) => ({ ...task, id: String(task.id || task._id), estimateMin: minutes(task), dependencies: Array.isArray(task.dependencies) ? task.dependencies.map(String) : [] })); }

function topoOrder(tasks) {
  const byId = new Map(tasks.map((task) => [task.id, task]));
  const visiting = new Set(); const visited = new Set(); const output = [];
  function visit(id) {
    if (visiting.has(id)) throw new Error("Dependency cycle makes this scenario infeasible.");
    if (visited.has(id)) return;
    const task = byId.get(id); if (!task) return;
    visiting.add(id); task.dependencies.forEach(visit); visiting.delete(id); visited.add(id); output.push(task);
  }
  tasks.forEach((task) => visit(task.id));
  return output;
}

export function simulateScenario({ baseline = [], changes = {}, capacityMin = null } = {}) {
  const tasks = cloneTasks(baseline);
  const assumptions = [];
  const removed = new Set((changes.removeTaskIds || []).map(String));
  const changed = new Map(Object.entries(changes.estimates || {}).map(([id, value]) => [String(id), Number(value)]));
  const dueDate = changes.deadline ? new Date(changes.deadline) : null;
  if (changes.deadline && Number.isNaN(dueDate.getTime())) throw new Error("Invalid scenario deadline.");
  const scenarioTasks = tasks.filter((task) => !removed.has(task.id)).map((task) => ({ ...task, estimateMin: changed.has(task.id) ? Math.max(15, changed.get(task.id)) : task.estimateMin }));
  if (removed.size) assumptions.push(`${removed.size} task(s) removed from the alternative.`);
  if (changed.size) assumptions.push("Changed estimates are treated as fixed inputs.");
  if (dueDate) assumptions.push(`Target date is ${dueDate.toISOString()}.`);
  const ordered = topoOrder(scenarioTasks);
  const totalMinutes = ordered.reduce((sum, task) => sum + task.estimateMin, 0);
  const available = capacityMin == null ? totalMinutes : Math.max(0, Number(capacityMin) || 0);
  const infeasibleReasons = [];
  if (totalMinutes > available) infeasibleReasons.push(`Requires ${totalMinutes} minutes but only ${available} minutes are available.`);
  const overdue = dueDate && ordered.some((task) => task.deadline && new Date(task.deadline) > dueDate);
  if (overdue) infeasibleReasons.push("At least one task deadline is later than the scenario target date.");
  return {
    mutates: false,
    feasible: infeasibleReasons.length === 0,
    assumptions,
    totals: { taskCount: ordered.length, minutes: totalMinutes, availableMinutes: available },
    riskFlags: infeasibleReasons,
    tasks: ordered.map((task) => ({ id: task.id, title: task.title, estimateMin: task.estimateMin, priority: task.priority, deadline: task.deadline || null }))
  };
}

export function compareScenarios(baselineInput, alternatives = []) {
  return alternatives.map((alternative, index) => ({ id: alternative.id || `alternative-${index + 1}`, ...simulateScenario({ ...baselineInput, changes: alternative.changes || {} }) }));
}

export { priorityWeight };
