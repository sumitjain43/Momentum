import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  isMatchingTaskPlanCalendarEvent,
  taskDayCalendarEventId
} from "../lib/ai-agent-approval.mjs";

describe("approved task-plan calendar event identity", () => {
  it("uses a stable, valid ObjectId for retries of the same user's task on the same local day", () => {
    const id = taskDayCalendarEventId("user-1", "task-1", "2026-12-29T00:00:00+05:30");

    assert.match(id, /^[a-f\d]{24}$/);
    assert.equal(id, taskDayCalendarEventId("user-1", "task-1", "2026-12-29T08:30:00+00:00"));
  });

  it("keeps different users, tasks, and local days on distinct event identities", () => {
    const id = taskDayCalendarEventId("user-1", "task-1", "2026-12-29T00:00:00+05:30");

    assert.notEqual(id, taskDayCalendarEventId("user-2", "task-1", "2026-12-29T00:00:00+05:30"));
    assert.notEqual(id, taskDayCalendarEventId("user-1", "task-2", "2026-12-29T00:00:00+05:30"));
    assert.notEqual(id, taskDayCalendarEventId("user-1", "task-1", "2026-12-30T00:00:00+05:30"));
  });

  it("only treats an active event with the exact owner, task, title, and time as an idempotent replay", () => {
    const event = {
      user: "user-1",
      sourceType: "task",
      sourceId: "task-1",
      title: "Finish report",
      start: "2026-12-29T04:30:00.000Z",
      end: "2026-12-29T05:00:00.000Z",
      isDeleted: false
    };
    const expected = {
      userId: "user-1",
      taskId: "task-1",
      title: "Finish report",
      start: "2026-12-29T04:30:00.000Z",
      end: "2026-12-29T05:00:00.000Z"
    };

    assert.equal(isMatchingTaskPlanCalendarEvent(event, expected), true);
    assert.equal(isMatchingTaskPlanCalendarEvent({ ...event, user: "user-2" }, expected), false);
    assert.equal(isMatchingTaskPlanCalendarEvent({ ...event, isDeleted: true }, expected), false);
    assert.equal(isMatchingTaskPlanCalendarEvent({ ...event, end: "2026-12-29T05:15:00.000Z" }, expected), false);
  });
});
