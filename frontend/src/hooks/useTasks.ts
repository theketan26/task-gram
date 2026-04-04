"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { tasksApi } from "@/lib/api";
import type { CreateTaskData, Task, TaskFilters, UpdateTaskData } from "@/types";

export const taskKeys = {
  all: ["tasks"] as const,
  lists: () => [...taskKeys.all, "list"] as const,
  list: (filters: TaskFilters) => [...taskKeys.lists(), filters] as const,
  detail: (id: string) => [...taskKeys.all, "detail", id] as const,
};

export function useTasks(filters?: TaskFilters) {
  return useQuery({
    queryKey: taskKeys.list(filters ?? {}),
    queryFn: () => tasksApi.list(filters),
  });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateTaskData) => tasksApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

export function useUpdateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTaskData }) =>
      tasksApi.update(id, data),
    onMutate: async ({ id, data }) => {
      await qc.cancelQueries({ queryKey: taskKeys.lists() });
      const snapshot = qc.getQueriesData({ queryKey: taskKeys.lists() });
      qc.setQueriesData({ queryKey: taskKeys.lists() }, (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        const resp = old as { data: Task[]; meta: unknown };
        return {
          ...resp,
          data: resp.data.map((t) => (t.id === id ? { ...t, ...data } : t)),
        };
      });
      return { snapshot };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.snapshot) {
        ctx.snapshot.forEach(([key, val]) => qc.setQueryData(key, val));
      }
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

export function useDeleteTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: taskKeys.lists() });
      const snapshot = qc.getQueriesData({ queryKey: taskKeys.lists() });
      qc.setQueriesData({ queryKey: taskKeys.lists() }, (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        const resp = old as { data: Task[]; meta: { total: number } };
        const taskInData = resp.data.some((t) => t.id === id);
        return {
          ...resp,
          data: resp.data.filter((t) => t.id !== id),
          meta: { ...resp.meta, total: taskInData ? resp.meta.total - 1 : resp.meta.total },
        };
      });
      return { snapshot };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.snapshot) {
        ctx.snapshot.forEach(([key, val]) => qc.setQueryData(key, val));
      }
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}

export function useToggleTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.toggle(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: taskKeys.lists() });
      const snapshot = qc.getQueriesData({ queryKey: taskKeys.lists() });
      qc.setQueriesData({ queryKey: taskKeys.lists() }, (old: unknown) => {
        if (!old || typeof old !== "object") return old;
        const resp = old as { data: Task[]; meta: unknown };
        return {
          ...resp,
          data: resp.data.map((t) =>
            t.id === id
              ? { ...t, status: t.status === "DONE" ? "TODO" : "DONE" }
              : t
          ),
        };
      });
      return { snapshot };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.snapshot) {
        ctx.snapshot.forEach(([key, val]) => qc.setQueryData(key, val));
      }
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: taskKeys.lists() });
    },
  });
}
