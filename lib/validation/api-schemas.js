import { z } from "zod";

const optionalDate = z
  .union([z.string().datetime(), z.string().date(), z.literal(""), z.null()])
  .optional()
  .transform((value) => (value ? new Date(value) : null));

const id = z.string().min(12).max(32);
const color = z.string().regex(/^#[0-9a-f]{6}$/i).optional();

export const listQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  q: z.string().trim().max(120).optional(),
  search: z.string().trim().max(120).optional(),
  status: z.string().trim().max(40).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  category: z.string().trim().optional(),
  tag: z.string().trim().optional(),
  view: z.string().trim().optional(),
  sort: z.string().trim().max(80).optional(),
  order: z.enum(["asc", "desc"]).default("desc"),
  completed: z.enum(["true", "false"]).optional(),
  pending: z.enum(["true", "false"]).optional(),
  archived: z.enum(["true", "false"]).optional(),
  favorites: z.enum(["true", "false"]).optional(),
  pinned: z.enum(["true", "false"]).optional()
});

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1).max(120),
  scopes: z.string().trim().optional(),
  limit: z.coerce.number().int().min(1).max(25).default(8)
});

export const resourceParamsSchema = z.object({
  resource: z.string().trim().min(2).max(40),
  id: id.optional()
});

export const taskSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(2000).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  category: id.nullish(),
  deadline: optionalDate,
  reminderTime: optionalDate,
  estimatedDuration: z.coerce.number().min(0).optional(),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).optional(),
  color,
  notes: z.string().trim().max(4000).optional(),
  status: z.enum(["todo", "in_progress", "blocked", "completed", "archived"]).optional(),
  completionPercentage: z.coerce.number().min(0).max(100).optional(),
  pinned: z.boolean().optional(),
  favorited: z.boolean().optional()
});

export const habitSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(2000).optional(),
  type: z.enum(["daily", "weekly", "monthly"]).optional(),
  category: id.nullish(),
  target: z.coerce.number().min(1).optional(),
  unit: z.string().trim().max(40).optional(),
  color,
  icon: z.string().trim().max(60).optional(),
  status: z.enum(["active", "paused", "archived"]).optional()
});

export const goalSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(2000).optional(),
  deadline: optionalDate,
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  category: id.nullish(),
  target: z.coerce.number().min(0).optional(),
  progress: z.coerce.number().min(0).max(100).optional(),
  status: z.enum(["not_started", "active", "paused", "completed", "archived"]).optional(),
  notes: z.string().trim().max(4000).optional()
});

export const genericResourceSchema = z.record(z.any());

export const resourceSchemas = {
  tasks: taskSchema,
  habits: habitSchema,
  goals: goalSchema
};
