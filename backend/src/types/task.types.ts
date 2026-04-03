import type { TaskStatus, Priority } from "@prisma/client";

// ─── Response shapes ────────────────────────────────────────────────────────

export interface TaskResponse {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | null; // ISO-8601
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface PaginatedTasksResponse {
  data: TaskResponse[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

// ─── Query params ────────────────────────────────────────────────────────────

export type StatusFilter = "completed" | "pending" | "in_progress" | "all";

export interface TaskQueryParams {
  page: number;
  limit: number;
  status: StatusFilter;
  search: string;
  priority?: Priority;
  sortBy: "createdAt" | "updatedAt" | "dueDate" | "priority";
  order: "asc" | "desc";
}
