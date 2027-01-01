import { createHash } from "node:crypto";

export function taskDayCalendarEventId(userId, taskId, dayStart) {
  const localDay = String(dayStart).slice(0, 10);
  return createHash("sha256")
    .update(`momentum:approved-task-plan:v1:${userId}:${taskId}:${localDay}`)
    .digest("hex")
    .slice(0, 24);
}

export function isMatchingTaskPlanCalendarEvent(event, expected) {
  return Boolean(
    event &&
    event.isDeleted !== true &&
    String(event.user) === String(expected.userId) &&
    event.sourceType === "task" &&
    String(event.sourceId) === expected.taskId &&
    event.title === expected.title &&
    new Date(event.start).getTime() === new Date(expected.start).getTime() &&
    new Date(event.end).getTime() === new Date(expected.end).getTime()
  );
}
