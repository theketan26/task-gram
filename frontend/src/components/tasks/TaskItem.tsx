"use client";

import { useState, useRef, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronDown } from "lucide-react";
import { toast } from "sonner";
import GlassCard from "@/components/ui/GlassCard";
import {
  AnimatedCheckIcon,
  AnimatedTrashIcon,
} from "@/components/ui/AnimatedIcons";
import { useToggleTask, useDeleteTask, useUpdateTask } from "@/hooks/useTasks";
import {
  cn,
  formatDueDate,
  isDueDatePast,
  priorityConfig,
  statusConfig,
} from "@/lib/utils";
import type { Task, TaskStatus } from "@/types";

const statusOrder: TaskStatus[] = ["TODO", "IN_PROGRESS", "DONE"];

interface TaskItemProps {
  task: Task;
}

export default function TaskItem({ task }: TaskItemProps) {
  const [trashHovered, setTrashHovered] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const statusRef = useRef<HTMLDivElement>(null);

  const toggleTask = useToggleTask();
  const deleteTask = useDeleteTask();
  const updateTask = useUpdateTask();

  const isDone = task.status === "DONE";
  const priority = priorityConfig[task.priority];
  const status = statusConfig[task.status];
  const dueLabel = formatDueDate(task.dueDate);
  const duePast = isDueDatePast(task.dueDate) && !isDone;

  // Close dropdown on outside click
  useEffect(() => {
    if (!statusOpen) return;
    const handler = (e: MouseEvent) => {
      if (statusRef.current && !statusRef.current.contains(e.target as Node)) {
        setStatusOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [statusOpen]);

  const handleToggle = async () => {
    setIsToggling(true);
    try {
      await toggleTask.mutateAsync(task.id);
      toast.success(isDone ? "Task reopened" : "Task completed!", {
        description: task.title,
      });
    } catch {
      toast.error("Failed to update task");
    } finally {
      setIsToggling(false);
    }
  };

  const handleStatusChange = async (newStatus: TaskStatus) => {
    setStatusOpen(false);
    if (newStatus === task.status) return;
    try {
      await updateTask.mutateAsync({ id: task.id, data: { status: newStatus } });
      toast.success(`Moved to ${statusConfig[newStatus].label}`, {
        description: task.title,
      });
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTask.mutateAsync(task.id);
      toast.success("Task deleted", { description: task.title });
    } catch {
      toast.error("Failed to delete task");
    }
  };

  return (
    <GlassCard
      intensity="md"
      className={cn(
        "group flex items-start gap-4 p-4 transition-opacity duration-300",
        isDone && "opacity-60"
      )}
    >
      {/* Toggle check */}
      <button
        onClick={handleToggle}
        disabled={isToggling}
        className={cn(
          "mt-0.5 shrink-0 transition-transform duration-150 active:scale-90",
          isDone ? "text-teal-600" : "text-slate-400 hover:text-teal-500"
        )}
        aria-label={isDone ? "Mark incomplete" : "Mark complete"}
      >
        <AnimatedCheckIcon checked={isDone} />
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p
              className={cn(
                "font-sora font-semibold text-sm text-[#134e4a] truncate leading-snug",
                isDone && "line-through text-[#134e4a]/50"
              )}
            >
              {task.title}
            </p>
            {task.description && (
              <p className="font-dm text-xs text-[#134e4a]/55 mt-0.5 line-clamp-1">
                {task.description}
              </p>
            )}
          </div>

          {/* Delete button — visible on hover */}
          <button
            onClick={handleDelete}
            disabled={deleteTask.isPending}
            onMouseEnter={() => setTrashHovered(true)}
            onMouseLeave={() => setTrashHovered(false)}
            className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-[#134e4a]/30 hover:text-rose-500 p-1 -m-1 rounded-lg hover:bg-rose-50/60"
            aria-label="Delete task"
          >
            <AnimatedTrashIcon hovered={trashHovered} />
          </button>
        </div>

        {/* Badges row */}
        <div className="flex items-center flex-wrap gap-2 mt-2.5">
          {/* Priority badge */}
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold font-dm",
              priority.color
            )}
          >
            <span className={cn("w-1.5 h-1.5 rounded-full", priority.dot)} />
            {priority.label}
          </span>

          {/* Status badge — clickable dropdown */}
          <div ref={statusRef} className="relative">
            <button
              onClick={() => setStatusOpen((o) => !o)}
              disabled={updateTask.isPending}
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold font-dm transition-all duration-150 hover:brightness-95 active:scale-95",
                status.color
              )}
              aria-label="Change status"
            >
              {status.label}
              <motion.span
                animate={{ rotate: statusOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              >
                <ChevronDown className="w-2.5 h-2.5" />
              </motion.span>
            </button>

            <AnimatePresence>
              {statusOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: -4 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  className="absolute left-0 top-full mt-1.5 z-20 min-w-[130px] bg-white/90 backdrop-blur-xl border border-white/30 rounded-xl shadow-glass overflow-hidden"
                >
                  {statusOrder.map((s) => (
                    <button
                      key={s}
                      onClick={() => handleStatusChange(s)}
                      className={cn(
                        "w-full flex items-center gap-2 px-3 py-2 text-left text-[11px] font-dm font-medium transition-colors duration-100 hover:bg-[#134e4a]/6",
                        s === task.status
                          ? "text-[#134e4a] font-semibold"
                          : "text-[#134e4a]/60"
                      )}
                    >
                      {s === task.status && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#134e4a] shrink-0" />
                      )}
                      <span className={s !== task.status ? "pl-3.5" : ""}>
                        {statusConfig[s].label}
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Due date */}
          {dueLabel && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-[10px] font-dm font-medium",
                duePast ? "text-rose-500" : "text-[#134e4a]/50"
              )}
            >
              <CalendarDays className="w-3 h-3" />
              {dueLabel}
            </span>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
