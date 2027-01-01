export function dependencyCreatesCycle(edges, predecessor, successor) {
  const graph = new Map();
  for (const edge of edges) { if (!graph.has(String(edge.predecessor))) graph.set(String(edge.predecessor), []); graph.get(String(edge.predecessor)).push(String(edge.successor)); }
  if (!graph.has(String(predecessor))) graph.set(String(predecessor), []); graph.get(String(predecessor)).push(String(successor));
  const visiting = new Set(); const visited = new Set();
  function visit(node) { if (visiting.has(node)) return true; if (visited.has(node)) return false; visiting.add(node); for (const next of graph.get(node) || []) if (visit(next)) return true; visiting.delete(node); visited.add(node); return false; }
  return [...graph.keys()].some(visit);
}

export function orderTasksByDependencies(tasks = [], edges = [], alreadyScheduled = new Set()) {
  const taskById = new Map(tasks.map((task) => [String(task._id || task.id), task]));
  const predecessors = new Map();
  for (const edge of edges) {
    const predecessor = String(edge.predecessor); const successor = String(edge.successor);
    if (!taskById.has(successor) || !taskById.has(predecessor)) continue;
    if (!predecessors.has(successor)) predecessors.set(successor, []);
    predecessors.get(successor).push(predecessor);
  }
  const remaining = new Set([...taskById.keys()].filter((id) => !alreadyScheduled.has(id)));
  const completed = new Set(alreadyScheduled);
  const ordered = [];
  while (remaining.size) {
    const ready = [...remaining].filter((id) => (predecessors.get(id) || []).every((id) => completed.has(id)));
    if (!ready.length) break;
    for (const id of ready) {
      ordered.push(taskById.get(id)); remaining.delete(id); completed.add(id);
    }
  }
  return { ordered, blocked: [...remaining].map((id) => taskById.get(id)) };
}
