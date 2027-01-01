export function summarizeWorkHours(tasks = [], start, end, timeEntries = []) {
  const from = new Date(start); const until = new Date(end);
  const completed = tasks.filter((task) => {
    const completedAt = new Date(task.completedAt);
    return task.status === "completed" && !Number.isNaN(completedAt.getTime()) && completedAt >= from && completedAt < until;
  });
  const byDay = new Map();
  const entriesByTask = new Map();
  const entriesInRange = timeEntries.filter((entry) => {
    const loggedAt = new Date(entry.loggedAt);
    return !Number.isNaN(loggedAt.getTime()) && loggedAt >= from && loggedAt < until;
  });
  for (const entry of entriesInRange) {
    const taskId = String(entry.task || entry.taskId || "");
    entriesByTask.set(taskId, (entriesByTask.get(taskId) || 0) + Math.max(0, Number(entry.minutes) || 0));
  }
  let plannedMinutes = 0; let loggedMinutes = 0;
  const items = completed.map((task) => {
    const completedAt = new Date(task.completedAt);
    const planned = Math.max(0, Number(task.estimatedDuration) || 0);
    const taskId = String(task._id);
    const logged = entriesByTask.has(taskId) ? entriesByTask.get(taskId) : Math.max(0, Number(task.actualDuration) || 0);
    plannedMinutes += planned; loggedMinutes += logged;
    const day = completedAt.toISOString().slice(0, 10);
    const current = byDay.get(day) || { date: day, plannedMinutes: 0, loggedMinutes: 0, completedTasks: 0 };
    current.plannedMinutes += planned; current.loggedMinutes += logged; current.completedTasks += 1; byDay.set(day, current);
    return { id: String(task._id), title: task.title, description: task.description || "", completedAt, plannedMinutes: planned, loggedMinutes: logged, isLogged: logged > 0 };
  });
  const completedIds = new Set(completed.map((task) => String(task._id)));
  for (const entry of entriesInRange) {
    const taskId = String(entry.task || entry.taskId || "");
    if (completedIds.has(taskId)) continue;
    loggedMinutes += Math.max(0, Number(entry.minutes) || 0);
    const loggedAt = new Date(entry.loggedAt);
    const day = loggedAt.toISOString().slice(0, 10);
    const current = byDay.get(day) || { date: day, plannedMinutes: 0, loggedMinutes: 0, completedTasks: 0 };
    current.loggedMinutes += Math.max(0, Number(entry.minutes) || 0); byDay.set(day, current);
  }
  const loggedOnlyItems = [...entriesByTask.entries()]
    .filter(([taskId]) => !completedIds.has(taskId))
    .map(([taskId, minutes]) => {
      const task = tasks.find((item) => String(item._id) === taskId);
      return { id: taskId, title: task?.title || "Logged task", description: task?.description || "", completedAt: null, plannedMinutes: 0, loggedMinutes: minutes, isLogged: true };
    });
  return {
    plannedMinutes,
    loggedMinutes,
    unloggedMinutes: Math.max(0, plannedMinutes - loggedMinutes),
    completedTasks: completed.length,
    byDay: [...byDay.values()].sort((a, b) => a.date.localeCompare(b.date)),
    items: [...items, ...loggedOnlyItems].sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0))
  };
}
