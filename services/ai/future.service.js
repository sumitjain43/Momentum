export function sortFutureReminders(memories = []) {
  const now = Date.now();
  return memories
    .filter((memory) => memory.futureReminder && new Date(memory.futureReminder).getTime() >= now)
    .sort((a, b) => new Date(a.futureReminder) - new Date(b.futureReminder));
}
