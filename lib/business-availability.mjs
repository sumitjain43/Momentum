export function normalizeAvailability(input = {}) {
  const mode = input.mode === "free_busy" ? "free_busy" : "declared";
  const shareEnabled = input.shareEnabled === true;
  const weekly = Array.isArray(input.weekly) ? input.weekly : [];
  if (weekly.length > 14) throw new Error("Availability can contain at most 14 time blocks.");

  const normalized = weekly.map((block) => {
    const dayOfWeek = Number(block?.dayOfWeek);
    const startMinute = Number(block?.startMinute);
    const endMinute = Number(block?.endMinute);
    if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) throw new Error("Availability day must be between 0 and 6.");
    if (!Number.isInteger(startMinute) || !Number.isInteger(endMinute) || startMinute < 0 || endMinute > 1440 || endMinute <= startMinute) {
      throw new Error("Availability time block is invalid.");
    }
    return { dayOfWeek, startMinute, endMinute };
  }).sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.startMinute - b.startMinute);

  for (let index = 1; index < normalized.length; index += 1) {
    const previous = normalized[index - 1];
    const current = normalized[index];
    if (previous.dayOfWeek === current.dayOfWeek && current.startMinute < previous.endMinute) {
      throw new Error("Availability time blocks cannot overlap.");
    }
  }
  return { mode, shareEnabled, weekly: normalized };
}

export function publicAvailabilityView(item) {
  return {
    user: String(item.user),
    mode: item.mode,
    timezone: item.timezone || "UTC",
    weekly: item.weekly || [],
    shareEnabled: item.shareEnabled === true
  };
}
