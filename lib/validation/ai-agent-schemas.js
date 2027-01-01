import { z } from "zod";

const taskIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid task ID.");
const planFields = {
  dayStart: z.string().datetime({ offset: true }),
  dayEnd: z.string().datetime({ offset: true }),
  startAt: z.string().datetime({ offset: true }),
  windowMinutes: z.number().int().min(30).max(600),
  idempotencyKey: z.string().trim().min(1).max(160).optional()
};

function validatePlanWindow(value, context) {
  const dayStart = new Date(value.dayStart);
  const dayEnd = new Date(value.dayEnd);
  const startAt = new Date(value.startAt);
  const dayLength = dayEnd.getTime() - dayStart.getTime();
  const windowEnd = startAt.getTime() + value.windowMinutes * 60_000;

  if (dayLength < 23 * 60 * 60_000 || dayLength > 25 * 60 * 60_000) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["dayEnd"], message: "Invalid local day range." });
  }
  if (startAt < dayStart || startAt >= dayEnd) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["startAt"], message: "Start time must be within the selected day." });
  }
  if (windowEnd > dayEnd) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["windowMinutes"], message: "Planning window must end on the selected day." });
  }
  if (startAt.getTime() <= Date.now()) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["startAt"], message: "Choose a future start time." });
  }
  if (value.taskIds && new Set(value.taskIds).size !== value.taskIds.length) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["taskIds"], message: "Task IDs must be unique." });
  }
}

export const taskPlanSchema = z
  .object({
    ...planFields,
    taskIds: z.array(taskIdSchema).max(50).optional()
  })
  .superRefine(validatePlanWindow);

export const approveTaskPlanSchema = z
  .object({
    proposalId: taskIdSchema,
    ...planFields,
    expectedItems: z.array(z.object({
      taskId: taskIdSchema,
      title: z.string().trim().min(1).max(180),
      start: z.string().datetime({ offset: true }),
      end: z.string().datetime({ offset: true })
    })).min(1).max(50)
  })
  .superRefine((value, context) => {
    validatePlanWindow(value, context);
    const seenTaskIds = new Set();
    const dayEnd = new Date(value.dayEnd).getTime();
    const windowStart = new Date(value.startAt).getTime();
    const windowEnd = windowStart + value.windowMinutes * 60_000;

    value.expectedItems.forEach((item, index) => {
      const start = new Date(item.start).getTime();
      const end = new Date(item.end).getTime();
      if (seenTaskIds.has(item.taskId)) {
        context.addIssue({ code: z.ZodIssueCode.custom, path: ["expectedItems", index, "taskId"], message: "Task IDs must be unique." });
      }
      if (start < windowStart || end <= start || end > windowEnd || end > dayEnd) {
        context.addIssue({ code: z.ZodIssueCode.custom, path: ["expectedItems", index], message: "Scheduled task time is outside the planning window." });
      }
      seenTaskIds.add(item.taskId);
    });
  });
