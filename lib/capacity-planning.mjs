const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1 };

export function normalizeCapacityProfile(input = {}) {
  const weeklyCapacityMinutes = Math.max(0, Math.min(10080, Number(input.weeklyCapacityMinutes ?? 2400)));
  const bufferPercent = Math.max(0, Math.min(90, Number(input.bufferPercent ?? 20)));
  const dailyCapacityMinutes = Math.max(0, Math.min(1440, Number(input.dailyCapacityMinutes ?? Math.round(weeklyCapacityMinutes / 5))));
  const preferredSessionMinutes = Math.max(15, Math.min(240, Number(input.preferredSessionMinutes ?? 60)));
  const workDays = Array.isArray(input.workDays) && input.workDays.length ? [...new Set(input.workDays.map(Number).filter((day) => day >= 0 && day <= 6))].sort() : [1, 2, 3, 4, 5];
  return { weeklyCapacityMinutes, dailyCapacityMinutes, bufferPercent, preferredSessionMinutes, workDays, usableMinutes: Math.floor(weeklyCapacityMinutes * (1 - bufferPercent / 100)) };
}

export function planCapacity(tasks = [], profile = {}) {
  const capacity = normalizeCapacityProfile(profile);
  let remaining = capacity.usableMinutes;
  const ordered = [...tasks].sort((a, b) => {
    const priority = (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0);
    if (priority) return priority;
    const deadlineA = a.deadline ? new Date(a.deadline).getTime() : Number.POSITIVE_INFINITY;
    const deadlineB = b.deadline ? new Date(b.deadline).getTime() : Number.POSITIVE_INFINITY;
    return deadlineA - deadlineB;
  });
  const scheduled = []; const unscheduled = [];
  for (const task of ordered) {
    const minutes = Math.max(0, Number(task.estimatedDuration) || 0);
    if (minutes <= remaining) {
      scheduled.push({ id: String(task._id || task.id), title: task.title, minutes, reason: "within capacity" });
      remaining -= minutes;
    } else {
      unscheduled.push({ id: String(task._id || task.id), title: task.title, minutes, reason: remaining ? "capacity exceeded" : "no remaining capacity" });
    }
  }
  return {
    capacityMinutes: capacity.weeklyCapacityMinutes,
    bufferMinutes: capacity.weeklyCapacityMinutes - capacity.usableMinutes,
    usableMinutes: capacity.usableMinutes,
    scheduledMinutes: scheduled.reduce((sum, item) => sum + item.minutes, 0),
    unscheduledMinutes: unscheduled.reduce((sum, item) => sum + item.minutes, 0),
    scheduled,
    unscheduled,
    feasible: unscheduled.length === 0
  };
}
