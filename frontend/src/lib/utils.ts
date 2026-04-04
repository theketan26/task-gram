import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, isToday, isTomorrow, isPast } from "date-fns";
import type { Priority, TaskStatus } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDueDate(dateString: string | null): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (isToday(date)) return "Today";
  if (isTomorrow(date)) return "Tomorrow";
  return format(date, "MMM d, yyyy");
}

export function isDueDatePast(dateString: string | null): boolean {
  if (!dateString) return false;
  return isPast(new Date(dateString));
}

export const priorityConfig: Record<
  Priority,
  { label: string; color: string; dot: string }
> = {
  HIGH: {
    label: "High",
    color: "bg-rose-100/80 text-rose-700 border border-rose-200/60",
    dot: "bg-rose-500",
  },
  MEDIUM: {
    label: "Medium",
    color: "bg-amber-100/80 text-amber-700 border border-amber-200/60",
    dot: "bg-amber-500",
  },
  LOW: {
    label: "Low",
    color: "bg-sky-100/80 text-sky-700 border border-sky-200/60",
    dot: "bg-sky-400",
  },
};

export const statusConfig: Record<
  TaskStatus,
  { label: string; color: string }
> = {
  TODO: {
    label: "To Do",
    color: "bg-slate-100/80 text-slate-600 border border-slate-200/60",
  },
  IN_PROGRESS: {
    label: "In Progress",
    color: "bg-violet-100/80 text-violet-700 border border-violet-200/60",
  },
  DONE: {
    label: "Done",
    color: "bg-emerald-100/80 text-emerald-700 border border-emerald-200/60",
  },
};
