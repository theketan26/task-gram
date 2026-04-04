"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import Sidebar from "@/components/dashboard/Sidebar";
import TaskList from "@/components/tasks/TaskList";
import NewTaskModal from "@/components/tasks/NewTaskModal";
import GlassCard from "@/components/ui/GlassCard";
import { AnimatedPlusIcon } from "@/components/ui/AnimatedIcons";
import { useAuth } from "@/hooks/useAuth";

export default function TasksPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-page-from via-page-via to-page-to flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="font-sora text-primary-text/50 text-sm"
        >
          Loading…
        </motion.div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-page-from via-page-via to-page-to">
      <div
        className="pointer-events-none fixed top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full opacity-30 blur-3xl"
        style={{ background: "radial-gradient(circle, #99f6e4 0%, transparent 70%)" }}
      />
      <div
        className="pointer-events-none fixed bottom-[-10%] left-[-5%] w-[400px] h-[400px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #e9d5ff 0%, transparent 70%)" }}
      />

      <div className="flex relative">
        <Sidebar />

        <main className="flex-1 min-h-screen overflow-y-auto p-6 flex flex-col gap-6">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 24, delay: 0.1 }}
          >
            <GlassCard
              intensity="sm"
              className="px-5 py-3.5 flex items-center justify-between"
            >
              <div className="space-y-2">
                <p className="font-dm text-xs text-primary-text/50">
                  Task Management
                </p>
                <h1 className="font-sora text-lg font-bold text-primary-text leading-tight">
                  All Tasks
                </h1>
              </div>

              <motion.button
                onClick={() => setModalOpen(true)}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl font-dm font-semibold text-sm bg-brand text-white shadow-md shadow-teal-900/20 hover:bg-brand-dark transition-colors duration-200"
              >
                <AnimatedPlusIcon className="text-white" />
                New Task
              </motion.button>
            </GlassCard>
          </motion.div>

          {/* Full task list */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 260, damping: 24 }}
          >
            <TaskList />
          </motion.div>
        </main>
      </div>

      <NewTaskModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
