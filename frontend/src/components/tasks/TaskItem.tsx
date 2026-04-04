"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays } from "lucide-react";
import { toast } from "sonner";
import GlassCard from "@/components/ui/GlassCard";
import {
  AnimatedCheckIcon,
  AnimatedTrashIcon,
} from "@/components/ui/AnimatedIcons";
import { useToggleTask, useUpdateTask } from "@/hooks/useTasks";
import {
  cn,
  formatDueDate,
  isDueDatePast,
  priorityConfig,
  statusConfig,
} from "@/lib/utils";
import type { Task, TaskStatus } from "@/types";

interface TaskItemProps {
  task: Task;
  onDeleteRequest: (task: Task) => void;
}

export default function TaskItem({ task, onDeleteRequest }: TaskItemProps) {
  const [trashHovered, setTrashHovered] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const toggleTask = useToggleTask();
  const updateTask = useUpdateTask();

  const isDone = task.status === "DONE";
  const priority = priorityConfig[task.priority];
  const status = statusConfig[task.status];
  const dueLabel = formatDueDate(task.dueDate);
  const duePast = isDueDatePast(task.dueDate) && !isDone;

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

  const handleDelete = () => {
    onDeleteRequest(task);
  };

  // Action button 1: toggle between IN_PROGRESS and TODO
  const inProgressLabel =
    task.status === "IN_PROGRESS" ? "→ TODO" : "→ In Progress";
  const inProgressTarget: TaskStatus =
    task.status === "IN_PROGRESS" ? "TODO" : "IN_PROGRESS";
  const inProgressCls =
    task.status === "IN_PROGRESS"
      ? "bg-slate-100/80 text-slate-600 hover:bg-slate-200/80"
      : "bg-violet-100/80 text-violet-700 hover:bg-violet-200/80";

  // Action button 2: toggle between DONE and TODO
  const doneLabel = task.status === "DONE" ? "→ TODO" : "→ Done";
  const doneTarget: TaskStatus = task.status === "DONE" ? "TODO" : "DONE";
  const doneCls =
    task.status === "DONE"
      ? "bg-slate-100/80 text-slate-600 hover:bg-slate-200/80"
      : "bg-emerald-100/80 text-emerald-700 hover:bg-emerald-200/80";

  const cardAccent = isDone
    ? ""
    : duePast
    ? "bg-rose-500/[0.05] border border-rose-300/20"
    : task.priority === "HIGH"
    ? "bg-rose-500/[0.03]"
    : task.priority === "MEDIUM"
    ? "bg-amber-500/[0.03]"
    : "bg-sky-500/[0.03]";

  return (
    <GlassCard
      intensity="md"
      className={cn(
        "group flex items-start gap-4 p-4 transition-opacity duration-300",
        cardAccent,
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
                "font-sora font-semibold text-sm text-primary-text truncate leading-snug",
                isDone && "line-through text-primary-text/50"
              )}
            >
              {task.title}
            </p>
            {task.description && (
              <p className="font-dm text-xs text-primary-text/55 mt-0.5 line-clamp-1">
                {task.description}
              </p>
            )}
          </div>

          {/* Delete button — visible on hover */}
          <button
            onClick={handleDelete}
            onMouseEnter={() => setTrashHovered(true)}
            onMouseLeave={() => setTrashHovered(false)}
            className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 text-primary-text/30 hover:text-rose-500 p-1 -m-1 rounded-lg hover:bg-rose-50/60"
            aria-label="Delete task"
          >
            <AnimatedTrashIcon hovered={trashHovered} />
          </button>
        </div>

        {/* Badges + action buttons row */}
        <div className="flex items-center flex-wrap gap-2 mt-2.5">
          {/* Priority badge */}
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-semibold font-dm",
              priority.color
            )}
          >
            <span className={cn("w-1.5 h-1.5 rounded-full", priority.dot)} />
            {priority.label}
          </span>

          {/* Current status badge (static display) */}
          <span
            className={cn(
              "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold font-dm",
              status.color
            )}
          >
            {status.label}
          </span>

          {/* Action button: In Progress toggle */}
          <motion.button
            onClick={() => handleStatusChange(inProgressTarget)}
            disabled={updateTask.isPending}
            whileTap={{ scale: 0.94 }}
            className={cn(
              "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold font-dm transition-colors duration-150",
              inProgressCls
            )}
          >
            {inProgressLabel}
          </motion.button>

          {/* Action button: Done toggle */}
          <motion.button
            onClick={() => handleStatusChange(doneTarget)}
            disabled={updateTask.isPending}
            whileTap={{ scale: 0.94 }}
            className={cn(
              "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold font-dm transition-colors duration-150",
              doneCls
            )}
          >
            {doneLabel}
          </motion.button>

          {/* Due date */}
          {dueLabel && (
            <span
              className={cn(
                "inline-flex items-center gap-1 text-xs font-dm font-medium",
                duePast ? "text-rose-500" : "text-primary-text/50"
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
