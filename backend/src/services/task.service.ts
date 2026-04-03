import { Prisma, TaskStatus, Priority } from "@prisma/client";
import { prisma } from "../lib/prisma";
import type { CreateTaskInput, UpdateTaskInput, TaskQueryInput } from "../validators/task.validator";
import type { TaskResponse, PaginatedTasksResponse } from "../types/task.types";

// ─── Helpers ─────────────────────────────────────────────────────────────────

// Only the columns needed for list responses – avoids SELECT *
const TASK_SELECT = {
  id: true,
  title: true,
  description: true,
  status: true,
  priority: true,
  dueDate: true,
  createdAt: true,
  updatedAt: true,
  userId: true,
} satisfies Prisma.TaskSelect;

type TaskRow = Prisma.TaskGetPayload<{ select: typeof TASK_SELECT }>;

function toResponse(t: TaskRow): TaskResponse {
  return {
    ...t,
    dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  };
}

// Map the human-readable status filter to Prisma enum values
function buildStatusWhere(status: TaskQueryInput["status"]): TaskStatus | undefined {
  const map: Record<TaskQueryInput["status"], TaskStatus | undefined> = {
    all: undefined,
    completed: TaskStatus.DONE,
    pending: TaskStatus.TODO,
    in_progress: TaskStatus.IN_PROGRESS,
  };
  return map[status];
}

// Priority sort requires a manual ordering – wrap in a CASE expression
// Prisma doesn't natively order by enum weight, so we use raw ORDER BY injection
// via a computed relevance field only when sorting by priority.
const PRIORITY_ORDER: Record<Priority, number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
};

// ─── Service functions ────────────────────────────────────────────────────────

export async function listTasks(
  userId: string,
  query: TaskQueryInput
): Promise<PaginatedTasksResponse> {
  const { page, limit, status, search, priority, sortBy, order } = query;
  const skip = (page - 1) * limit;

  const statusEnum = buildStatusWhere(status);

  const where: Prisma.TaskWhereInput = {
    userId,
    ...(statusEnum && { status: statusEnum }),
    ...(priority && { priority }),
    ...(search && {
      title: { contains: search, mode: Prisma.QueryMode.insensitive },
    }),
  };

  // Run count + data fetch in a single transaction for consistency
  const [total, rows] = await prisma.$transaction([
    prisma.task.count({ where }),
    prisma.task.findMany({
      where,
      select: TASK_SELECT,
      orderBy: sortBy === "priority"
        ? [{ priority: order }, { createdAt: "desc" }]
        : [{ [sortBy]: order }, { id: "asc" }], // secondary sort on id for stable cursor
      skip,
      take: limit,
    }),
  ]);

  // If sorting by priority, re-sort in JS using our weight map
  // (DB enum ordering is alphabetical, not semantic)
  const sorted =
    sortBy === "priority"
      ? [...rows].sort((a, b) => {
          const diff = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
          return order === "asc" ? diff : -diff;
        })
      : rows;

  const totalPages = Math.ceil(total / limit);

  return {
    data: sorted.map(toResponse),
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
  };
}

export async function getTask(id: string, userId: string): Promise<TaskResponse> {
  const task = await prisma.task.findUnique({
    where: { id },
    select: TASK_SELECT,
  });

  if (!task) {
    throw Object.assign(new Error("Task not found"), { code: "NOT_FOUND" });
  }
  if (task.userId !== userId) {
    throw Object.assign(new Error("Access denied"), { code: "FORBIDDEN" });
  }

  return toResponse(task);
}

export async function createTask(
  userId: string,
  input: CreateTaskInput
): Promise<TaskResponse> {
  const task = await prisma.task.create({
    data: {
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      userId,
    },
    select: TASK_SELECT,
  });

  return toResponse(task);
}

export async function updateTask(
  id: string,
  userId: string,
  input: UpdateTaskInput
): Promise<TaskResponse> {
  // Ownership check with a single targeted query (no extra round-trip)
  const existing = await prisma.task.findUnique({
    where: { id },
    select: { userId: true },
  });

  if (!existing) {
    throw Object.assign(new Error("Task not found"), { code: "NOT_FOUND" });
  }
  if (existing.userId !== userId) {
    throw Object.assign(new Error("Access denied"), { code: "FORBIDDEN" });
  }

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.description !== undefined && { description: input.description }),
      ...(input.status !== undefined && { status: input.status }),
      ...(input.priority !== undefined && { priority: input.priority }),
      ...(input.dueDate !== undefined && {
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
      }),
    },
    select: TASK_SELECT,
  });

  return toResponse(task);
}

export async function deleteTask(id: string, userId: string): Promise<void> {
  const existing = await prisma.task.findUnique({
    where: { id },
    select: { userId: true },
  });

  if (!existing) {
    throw Object.assign(new Error("Task not found"), { code: "NOT_FOUND" });
  }
  if (existing.userId !== userId) {
    throw Object.assign(new Error("Access denied"), { code: "FORBIDDEN" });
  }

  await prisma.task.delete({ where: { id } });
}

export async function toggleTaskStatus(
  id: string,
  userId: string
): Promise<TaskResponse> {
  const existing = await prisma.task.findUnique({
    where: { id },
    select: { userId: true, status: true },
  });

  if (!existing) {
    throw Object.assign(new Error("Task not found"), { code: "NOT_FOUND" });
  }
  if (existing.userId !== userId) {
    throw Object.assign(new Error("Access denied"), { code: "FORBIDDEN" });
  }

  // Toggle: DONE → TODO, anything else → DONE
  const nextStatus: TaskStatus =
    existing.status === TaskStatus.DONE ? TaskStatus.TODO : TaskStatus.DONE;

  const task = await prisma.task.update({
    where: { id },
    data: { status: nextStatus },
    select: TASK_SELECT,
  });

  return toResponse(task);
}
