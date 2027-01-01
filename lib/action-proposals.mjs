const actionTypes = new Set(["task_create", "task_update", "calendar_event_create"]);
const allowedTaskFields = new Set(["title", "description", "status", "priority", "deadline", "estimatedDuration"]);
const allowedCalendarFields = new Set(["title", "description", "start", "end", "allDay", "color", "location"]);

export function validateActionDraft(input = {}) {
  if (!actionTypes.has(input.actionType)) throw new Error("Unsupported action type.");
  if (!String(input.idempotencyKey || "").trim()) throw new Error("Idempotency key is required.");
  if (input.actionType === "task_update" && !input.targetId) throw new Error("Task update requires a target.");
  const data = input.actionData || {};
  const diff = input.diff || data;
  if (["task_create", "task_update"].includes(input.actionType) && Object.keys(data).some((key) => !allowedTaskFields.has(key))) throw new Error("Task action contains an unsupported field.");
  if (["task_create", "task_update"].includes(input.actionType) && Object.keys(diff).some((key) => !allowedTaskFields.has(key))) throw new Error("Task diff contains an unsupported field.");
  if (input.actionType === "task_create" && !String(data.title || "").trim()) throw new Error("Task title is required.");
  if (input.actionType === "calendar_event_create") {
    if (!String(data.title || "").trim() || !data.start) throw new Error("Calendar event title and start are required.");
    if (Object.keys(data).some((key) => !allowedCalendarFields.has(key)) || Object.keys(diff).some((key) => !allowedCalendarFields.has(key))) throw new Error("Calendar action contains an unsupported field.");
    const start = new Date(data.start);
    const end = data.end ? new Date(data.end) : null;
    if (Number.isNaN(start.getTime()) || (end && Number.isNaN(end.getTime())) || (end && end <= start)) throw new Error("Calendar event time range is invalid.");
  }
  return { actionType: input.actionType, targetId: input.targetId || null, actionData: data, diff, rationale: String(input.rationale || ""), sources: Array.isArray(input.sources) ? input.sources.map(String) : [], risk: ["low", "medium", "high"].includes(input.risk) ? input.risk : "low", idempotencyKey: String(input.idempotencyKey) };
}

export function proposalIsExpired(proposal, now = new Date()) { return !proposal?.expiresAt || new Date(proposal.expiresAt).getTime() <= new Date(now).getTime(); }
export { allowedTaskFields, allowedCalendarFields };
