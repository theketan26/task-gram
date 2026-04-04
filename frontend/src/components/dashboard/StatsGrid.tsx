"use client";

import { motion } from "framer-motion";
import { CheckCircle2, Clock, ListTodo } from "lucide-react";
import { useQueries } from "@tanstack/react-query";
import GlassCard from "@/components/ui/GlassCard";
import { AnimatedNumber } from "@/components/ui/AnimatedIcons";
import { tasksApi } from "@/lib/api";
import { taskKeys } from "@/hooks/useTasks";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 300, damping: 24 },
  },
};

interface StatCardProps {
  label: string;
  value: number;
  icon: React.ReactNode;
  accent: string;
  accentBg: string;
  description: string;
  isLoading?: boolean;
}

function StatCard({
  label,
  value,
  icon,
  accent,
  accentBg,
  description,
  isLoading,
}: StatCardProps) {
  return (
    <motion.div variants={cardVariants}>
      <GlassCard hover className="p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-dm text-xs font-semibold uppercase tracking-widest text-[#134e4a]/50 mb-1">
              {label}
            </p>
            <p className={`font-sora text-4xl font-bold ${accent}`}>
              {isLoading ? (
                <span className="inline-block w-12 h-9 rounded-lg bg-current/10 animate-pulse" />
              ) : (
                <AnimatedNumber value={value} />
              )}
            </p>
          </div>
          <div className={`p-3 rounded-2xl ${accentBg}`}>{icon}</div>
        </div>
        <p className="font-dm text-xs text-[#134e4a]/50">{description}</p>
      </GlassCard>
    </motion.div>
  );
}

export default function StatsGrid() {
  // Three lightweight queries — only meta.total matters, no task data needed
  const results = useQueries({
    queries: [
      {
        queryKey: taskKeys.list({ status: "all", limit: 1 }),
        queryFn: () => tasksApi.list({ status: "all", limit: 1 }),
      },
      {
        queryKey: taskKeys.list({ status: "completed", limit: 1 }),
        queryFn: () => tasksApi.list({ status: "completed", limit: 1 }),
      },
      {
        queryKey: taskKeys.list({ status: "pending", limit: 1 }),
        queryFn: () => tasksApi.list({ status: "pending", limit: 1 }),
      },
      {
        queryKey: taskKeys.list({ status: "in_progress", limit: 1 }),
        queryFn: () => tasksApi.list({ status: "in_progress", limit: 1 }),
      },
    ],
  });

  const isLoading = results.some((r) => r.isLoading);
  const total = results[0].data?.meta.total ?? 0;
  const completed = results[1].data?.meta.total ?? 0;
  const pending =
    (results[2].data?.meta.total ?? 0) + (results[3].data?.meta.total ?? 0);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="grid grid-cols-3 gap-4"
    >
      <StatCard
        label="Total Tasks"
        value={total}
        icon={
          <ListTodo className="w-6 h-6 text-[#134e4a]" strokeWidth={1.8} />
        }
        accent="text-[#134e4a]"
        accentBg="bg-teal-50/80"
        description="All tasks in your workspace"
        isLoading={isLoading}
      />
      <StatCard
        label="Pending"
        value={pending}
        icon={<Clock className="w-6 h-6 text-amber-600" strokeWidth={1.8} />}
        accent="text-amber-600"
        accentBg="bg-amber-50/80"
        description="To do + in progress"
        isLoading={isLoading}
      />
      <StatCard
        label="Completed"
        value={completed}
        icon={
          <CheckCircle2
            className="w-6 h-6 text-emerald-600"
            strokeWidth={1.8}
          />
        }
        accent="text-emerald-600"
        accentBg="bg-emerald-50/80"
        description="Tasks finished successfully"
        isLoading={isLoading}
      />
    </motion.div>
  );
}
