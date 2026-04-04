"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { X } from "lucide-react";
import { toast } from "sonner";
import GlassCard from "@/components/ui/GlassCard";
import Input from "@/components/ui/Input";
import { AnimatedPlusIcon, Spinner } from "@/components/ui/AnimatedIcons";
import { useCreateTask } from "@/hooks/useTasks";
import { cn } from "@/lib/utils";

const schema = z.object({
  title: z.string().min(1, "Title is required").max(255, "Title too long"),
  description: z.string().max(2000, "Description too long").optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM"),
  status: z.enum(["TODO", "IN_PROGRESS"]).default("TODO"),
  dueDate: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface NewTaskModalProps {
  open: boolean;
  onClose: () => void;
}

const labelCls =
  "block font-dm text-xs font-semibold text-primary-text/60 uppercase tracking-widest mb-1.5";
const selectCls =
  "w-full bg-white/60 border border-brand/20 rounded-xl px-4 py-2.5 text-sm font-dm text-primary-text focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/40 transition-all duration-200";
const textareaCls =
  "w-full bg-white/60 border border-brand/20 rounded-xl px-4 py-3 text-sm font-dm text-primary-text placeholder:text-primary-text/35 focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand/40 transition-all duration-200 resize-none";
const errorCls = "mt-1 text-xs font-dm text-rose-500";

export default function NewTaskModal({ open, onClose }: NewTaskModalProps) {
  const createTask = useCreateTask();
  const overlayRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { priority: "MEDIUM", status: "TODO" },
  });

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (open) document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const onSubmit = async (data: FormData) => {
    try {
      await createTask.mutateAsync({
        ...data,
        dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : undefined,
        description: data.description || undefined,
      });
      toast.success("Task created!", { description: data.title });
      reset();
      onClose();
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to create task";
      toast.error(message);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            ref={overlayRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-brand/10 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ type: "spring", stiffness: 380, damping: 28 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <GlassCard
              intensity="lg"
              className="w-full max-w-lg pointer-events-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-brand/8">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 rounded-lg bg-brand/8">
                    <AnimatedPlusIcon className="text-primary-text" />
                  </div>
                  <h2 className="font-sora font-bold text-primary-text">
                    New Task
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-xl text-primary-text/40 hover:text-primary-text hover:bg-brand/8 transition-all duration-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 flex flex-col gap-4">
                {/* Title */}
                <div>
                  <label className={labelCls}>Title *</label>
                  <Input
                    {...register("title")}
                    placeholder="What needs to be done?"
                    className={cn(errors.title && "border-rose-300 focus:ring-rose-200")}
                    autoFocus
                  />
                  {errors.title && (
                    <p className={errorCls}>{errors.title.message}</p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className={labelCls}>Description</label>
                  <textarea
                    {...register("description")}
                    placeholder="Optional details…"
                    rows={2}
                    className={textareaCls}
                  />
                  {errors.description && (
                    <p className={errorCls}>{errors.description.message}</p>
                  )}
                </div>

                {/* Priority + Status row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelCls}>Priority</label>
                    <select {...register("priority")} className={selectCls}>
                      <option value="LOW">Low</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Status</label>
                    <select {...register("status")} className={selectCls}>
                      <option value="TODO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                    </select>
                  </div>
                </div>

                {/* Due date */}
                <div>
                  <label className={labelCls}>Due Date</label>
                  <Input
                    {...register("dueDate")}
                    type="date"
                    className="py-2.5"
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-brand/8">
                  <button
                    type="button"
                    onClick={() => { reset(); onClose(); }}
                    className="px-4 py-2 rounded-xl text-sm font-dm font-medium text-primary-text/60 hover:bg-brand/8 hover:text-primary-text transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <motion.button
                    type="submit"
                    disabled={isSubmitting}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-dm font-semibold bg-brand text-white shadow-md shadow-teal-900/20 hover:bg-brand-dark disabled:opacity-60 transition-colors duration-200"
                  >
                    {isSubmitting ? (
                      <>
                        <Spinner className="w-3.5 h-3.5" />
                        Creating…
                      </>
                    ) : (
                      <>
                        <AnimatedPlusIcon className="text-white" />
                        Create Task
                      </>
                    )}
                  </motion.button>
                </div>
              </form>
            </GlassCard>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
