export function createPlanningContext({ goals = [], tasks = [], habits = [], memories = [] } = {}) {
  return { goals, tasks, habits, memories, generatedAt: new Date().toISOString() };
}
