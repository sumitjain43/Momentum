export function buildRecoveryActions(tasks, capacityMinutes, now = new Date()) {
  let remaining = Math.max(0, Number(capacityMinutes) || 0);
  const actions = [];
  for (const task of [...tasks].sort((a, b) => (a.deadline || 0) - (b.deadline || 0))) {
    const minutes = Math.max(1, Number(task.estimatedDuration) || 30);
    if (task.locked || task.fixed) {
      actions.push({ task: task._id, action: "defer", minutes, reason: "fixed commitment requires review" });
      continue;
    }
    if (remaining >= minutes) {
      remaining -= minutes;
      actions.push({ task: task._id, action: "defer", minutes, newDeadline: new Date(now.getTime() + 24 * 60 * 60 * 1000) });
    } else if (remaining > 0) {
      actions.push({ task: task._id, action: "reduce", minutes: remaining, newDeadline: new Date(now.getTime() + 24 * 60 * 60 * 1000) });
      remaining = 0;
    } else {
      actions.push({ task: task._id, action: "defer", minutes, newDeadline: new Date(now.getTime() + 48 * 60 * 60 * 1000) });
    }
  }
  return actions;
}
