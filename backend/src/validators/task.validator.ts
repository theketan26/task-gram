import { z } from "zod";
import { TaskStatus, Priority } from "@prisma/client";

// ─── Body validators ─────────────────────────────────────────────────────────

export const createTaskSchema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(2000, "Description too long").optional(),
  status: z.enum(TaskStatus).optional(),
  priority: z.enum(Priority).optional(),
  dueDate: z
    .iso.datetime({ message: "dueDate must be an ISO-8601 datetime string" })
    .optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

// ─── Query-string validator ──────────────────────────────────────────────────

const pageInt = z.coerce
  .number({ error: "page must be a number" })
  .int()
  .min(1)
  .default(1);

const limitInt = z.coerce
  .number({ error: "limit must be a number" })
  .int()
  .min(1)
  .max(100)
  .default(20);

export const taskQuerySchema = z.object({
  page: pageInt,
  limit: limitInt,
  status: z.enum(["all", "completed", "pending", "in_progress"]).default("all"),
  search: z.string().max(100).default(""),
  priority: z.enum(Priority).optional(),
  sortBy: z
    .enum(["createdAt", "updatedAt", "dueDate", "priority"])
    .default("createdAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type TaskQueryInput = z.infer<typeof taskQuerySchema>;
