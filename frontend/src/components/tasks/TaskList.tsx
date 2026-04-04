"use client";

import { useState, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import TaskItem from "./TaskItem";
import GlassCard from "@/components/ui/GlassCard";
import { useTasks, useDeleteTask } from "@/hooks/useTasks";
import type { Task, TaskFilters, Priority } from "@/types";
import { cn } from "@/lib/utils";

const statusTabs = [
  { label: "All", value: "all" },
  { label: "To Do", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Done", value: "completed" },
] as const;

const priorityOptions: { label: string; value: Priority | "all" }[] = [
  { label: "All Priorities", value: "all" },
  { label: "High", value: "HIGH" },
  { label: "Medium", value: "MEDIUM" },
  { label: "Low", value: "LOW" },
];

export default function TaskList() {
  const [filters, setFilters] = useState<TaskFilters>({
    status: "all",
    page: 1,
    limit: 50,
    sortBy: "createdAt",
    order: "desc",
  });
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [pendingDeletionIds, setPendingDeletionIds] = useState<Set<string>>(new Set());
  const deletionTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  const activeFilters: TaskFilters = {
    ...filters,
    search: search || undefined,
  };

  const { data, isLoading, isError } = useTasks(activeFilters);
  const deleteTask = useDeleteTask();
  const allTasks = data?.data ?? [];
  const tasks = allTasks.filter((t) => !pendingDeletionIds.has(t.id));

  const handleDeleteRequest = (task: Task) => {
    setPendingDeletionIds((prev) => new Set([...prev, task.id]));

    const timerId = setTimeout(async () => {
      try {
        await deleteTask.mutateAsync(task.id);
      } catch {
        // restore on failure
        setPendingDeletionIds((prev) => {
          const next = new Set(prev);
          next.delete(task.id);
          return next;
        });
        toast.error("Failed to delete task");
      }
      deletionTimers.current.delete(task.id);
      toast.dismiss(`delete-${task.id}`);
    }, 10000);

    deletionTimers.current.set(task.id, timerId);

    toast(`Deleted "${task.title}"`, {
      id: `delete-${task.id}`,
      duration: 10000,
      action: {
        label: "Undo",
        onClick: () => {
          const tid = deletionTimers.current.get(task.id);
          if (tid) clearTimeout(tid);
          deletionTimers.current.delete(task.id);
          setPendingDeletionIds((prev) => {
            const next = new Set(prev);
            next.delete(task.id);
            return next;
          });
          toast.dismiss(`delete-${task.id}`);
        },
      },
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Search + filter bar */}
      <GlassCard intensity="sm" className="p-3 flex items-center gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary-text/40" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks…"
            className="w-full bg-transparent pl-9 pr-4 py-1.5 text-sm font-dm text-primary-text placeholder:text-primary-text/35 focus:outline-none"
          />
        </div>
        <button
          onClick={() => setShowFilters((p) => !p)}
          className={cn(
            "p-2 rounded-xl transition-colors duration-200",
            showFilters
              ? "bg-brand text-white"
              : "text-primary-text/50 hover:bg-brand/8 hover:text-primary-text"
          )}
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </GlassCard>

      {/* Priority filter (togglable) */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="overflow-hidden"
          >
            <GlassCard intensity="sm" className="px-4 py-3 flex items-center gap-3">
              <span className="font-dm text-xs font-semibold text-primary-text/50 uppercase tracking-widest">
                Priority
              </span>
              <div className="flex gap-2">
                {priorityOptions.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() =>
                      setFilters((f) => ({
                        ...f,
                        priority:
                          opt.value === "all" ? undefined : (opt.value as Priority),
                      }))
                    }
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-dm font-semibold transition-all duration-150",
                      (opt.value === "all" && !filters.priority) ||
                        filters.priority === opt.value
                        ? "bg-brand text-white"
                        : "bg-white/40 text-primary-text/60 hover:bg-white/70 hover:text-primary-text"
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status tabs */}
      <div className="flex gap-1.5">
        {statusTabs.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilters((f) => ({ ...f, status: tab.value }))}
            className={cn(
              "relative px-4 py-1.5 rounded-xl text-xs font-dm font-semibold transition-all duration-200",
              filters.status === tab.value
                ? "text-white"
                : "text-primary-text/60 bg-white/30 hover:bg-white/60 hover:text-primary-text"
            )}
          >
            {filters.status === tab.value && (
              <motion.span
                layoutId="active-tab"
                className="absolute inset-0 bg-brand rounded-xl"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{tab.label}</span>
          </button>
        ))}
        {data?.meta && (
          <span className="ml-auto font-dm text-xs text-primary-text/40 self-center">
            {data.meta.total} task{data.meta.total !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Task items */}
      <div className="flex flex-col gap-2.5">
        {isLoading && (
          <div className="flex flex-col gap-2.5">
            {[...Array(4)].map((_, i) => (
              <GlassCard key={i} className="h-20 animate-pulse">
                <span />
              </GlassCard>
            ))}
          </div>
        )}

        {isError && (
          <GlassCard className="p-6 text-center">
            <p className="font-dm text-sm text-rose-500">
              Failed to load tasks. Please refresh.
            </p>
          </GlassCard>
        )}

        <AnimatePresence mode="popLayout">
          {!isLoading &&
            tasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, x: -16, scale: 0.97 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 24, scale: 0.95, height: 0, marginBottom: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 26 }}
              >
                <TaskItem task={task} onDeleteRequest={handleDeleteRequest} />
              </motion.div>
            ))}
        </AnimatePresence>

        {!isLoading && tasks.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <GlassCard className="p-10 text-center">
              <p className="font-sora text-2xl font-bold text-primary-text/20 mb-1">
                ✓
              </p>
              <p className="font-dm text-sm text-primary-text/50">
                {search
                  ? "No tasks match your search"
                  : "No tasks yet — add one above!"}
              </p>
            </GlassCard>
          </motion.div>
        )}
      </div>
    </div>
  );
}
