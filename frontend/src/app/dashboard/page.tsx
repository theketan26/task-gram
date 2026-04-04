"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Bell } from "lucide-react";
import Sidebar from "@/components/dashboard/Sidebar";
import StatsGrid from "@/components/dashboard/StatsGrid";
import TaskList from "@/components/tasks/TaskList";
import NewTaskModal from "@/components/tasks/NewTaskModal";
import GlassCard from "@/components/ui/GlassCard";
import { AnimatedPlusIcon } from "@/components/ui/AnimatedIcons";
import { useAuth } from "@/hooks/useAuth";
import { format } from "date-fns";

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading, user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#e0f2f1] via-[#f3e5f5] to-[#e8f5e9] flex items-center justify-center">
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="font-sora text-[#134e4a]/50 text-sm"
        >
          Loading…
        </motion.div>
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e0f2f1] via-[#f3e5f5] to-[#e8f5e9]">
      {/* Decorative blobs */}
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
            <GlassCard intensity="sm" className="px-5 py-3.5 flex items-center justify-between">
              <div>
                <p className="font-dm text-xs text-[#134e4a]/50">
                  {format(new Date(), "EEEE, MMMM d")}
                </p>
                <h1 className="font-sora text-lg font-bold text-[#134e4a] leading-tight">
                  {user
                    ? `Good ${getGreeting()}, ${user.username}`
                    : "Dashboard"}
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <button className="p-2 rounded-xl text-[#134e4a]/50 hover:bg-[#134e4a]/8 hover:text-[#134e4a] transition-all duration-200">
                  <Bell className="w-4 h-4" strokeWidth={1.8} />
                </button>

                <motion.button
                  onClick={() => setModalOpen(true)}
                  whileHover="hover"
                  whileTap={{ scale: 0.96 }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl font-dm font-semibold text-sm bg-[#134e4a] text-white shadow-md shadow-teal-900/20 hover:bg-[#0d3d3a] transition-colors duration-200"
                >
                  <AnimatedPlusIcon className="text-white" />
                  New Task
                </motion.button>
              </div>
            </GlassCard>
          </motion.div>

          {/* Stats — self-contained, fetches its own accurate counts */}
          <StatsGrid />

          {/* Task section header */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35 }}
            className="flex items-center justify-between"
          >
            <div>
              <h2 className="font-sora font-bold text-[#134e4a]">My Tasks</h2>
              <p className="font-dm text-xs text-[#134e4a]/50 mt-0.5">
                Manage and track your work
              </p>
            </div>
            <button
              onClick={() => setModalOpen(true)}
              className="font-dm text-xs font-semibold text-[#134e4a]/50 hover:text-[#134e4a] transition-colors duration-200 flex items-center gap-1"
            >
              <AnimatedPlusIcon className="text-current" />
              Add task
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, type: "spring", stiffness: 260, damping: 24 }}
          >
            <TaskList />
          </motion.div>
        </main>
      </div>

      <NewTaskModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}
