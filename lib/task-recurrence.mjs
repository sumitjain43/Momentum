const dayMs = 24 * 60 * 60 * 1000;

function copyDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error("Invalid recurrence date.");
  return date;
}

export function nextTaskOccurrence(rule = {}, baseDate = new Date(), now = baseDate) {
  if (!rule?.enabled) return null;
  const base = copyDate(baseDate); const reference = copyDate(now);
  const interval = Math.max(1, Number(rule.interval) || 1);
  let candidate = new Date(base);
  if (rule.frequency === "daily") {
    while (candidate <= reference) candidate = new Date(candidate.getTime() + interval * dayMs);
  } else if (rule.frequency === "weekly") {
    const days = [...new Set((rule.daysOfWeek || []).map(Number).filter((day) => day >= 0 && day <= 6))].sort((a, b) => a - b);
    if (!days.length) candidate = new Date(candidate.getTime() + interval * 7 * dayMs);
    else {
      for (let i = 0; i <= 366; i += 1) {
        const probe = new Date(base.getTime() + i * dayMs);
        if (probe > reference && days.includes(probe.getDay())) { candidate = probe; break; }
      }
    }
  } else if (rule.frequency === "monthly") {
    const days = [...new Set((rule.daysOfMonth || []).map(Number).filter((day) => day >= 1 && day <= 31))].sort((a, b) => a - b);
    candidate = new Date(base);
    do {
      candidate.setMonth(candidate.getMonth() + (candidate <= reference ? interval : 0), 1);
      const day = days.find((value) => value <= new Date(candidate.getFullYear(), candidate.getMonth() + 1, 0).getDate()) || 1;
      candidate.setDate(day);
    } while (candidate <= reference);
  } else if (rule.frequency === "yearly") {
    candidate.setFullYear(candidate.getFullYear() + interval);
    while (candidate <= reference) candidate.setFullYear(candidate.getFullYear() + interval);
  } else if (rule.frequency === "custom") {
    while (candidate <= reference) candidate = new Date(candidate.getTime() + interval * dayMs);
  } else {
    return null;
  }
  if (rule.endsAt && candidate > copyDate(rule.endsAt)) return null;
  return candidate;
}

export function recurrenceSeriesId(task) {
  return String(task.recurrenceSeriesId || task._id || "");
}
