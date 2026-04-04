"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ListChecks,
  LogOut,
  Sparkles,
  AlertTriangle,
  Users,
  Settings,
} from "lucide-react";
import { SidebarIcon } from "@/components/ui/AnimatedIcons";
import GlassCard from "@/components/ui/GlassCard";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "All Tasks", href: "/dashboard/tasks", icon: ListChecks },
];

const comingSoonItems = [
  { label: "Teams", icon: Users },
  { label: "Settings", icon: Settings },
];

const containerVariants = {
  hidden: { x: -40, opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { type: "spring" as const, stiffness: 260, damping: 28, staggerChildren: 0.07 },
  },
};

const itemVariants = {
  hidden: { x: -16, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 300, damping: 24 } },
};

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showSignOutModal, setShowSignOutModal] = useState(false);

  return (
    <>
      <motion.aside
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-64 shrink-0 h-screen sticky top-0 flex flex-col gap-4 p-4 z-10"
      >
        {/* Logo */}
        <motion.div variants={itemVariants} className="px-2 pt-2 pb-1">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-brand flex items-center justify-center shadow-lg shadow-teal-900/30">
              <Sparkles className="w-5 h-5 text-white" strokeWidth={1.8} />
            </div>
            <div>
              <span className="font-sora text-lg font-bold tracking-tight text-primary-text">
                Task
              </span>
              <span className="font-sora text-lg font-bold tracking-tight text-primary-text/40">
                gram
              </span>
            </div>
          </div>
        </motion.div>

        {/* Nav */}
        <GlassCard intensity="sm" className="flex-1 p-3 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <motion.div key={item.href} variants={itemVariants}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl font-dm font-medium text-sm transition-all duration-200",
                    isActive
                      ? "bg-brand text-white shadow-md shadow-teal-900/20"
                      : "text-primary-text/70 hover:bg-brand/8 hover:text-primary-text"
                  )}
                >
                  <SidebarIcon
                    icon={item.icon}
                    isActive={isActive}
                    className={isActive ? "text-white" : "text-primary-text/60"}
                  />
                  {item.label}
                  {isActive && (
                    <motion.div
                      layoutId="active-pill"
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-white/60"
                    />
                  )}
                </Link>
              </motion.div>
            );
          })}
          {/* Divider */}
          <div className="my-1 border-t border-brand/8" />

          {/* Coming soon items */}
          {comingSoonItems.map((item) => (
            <motion.div key={item.label} variants={itemVariants} className="relative group/soon">
              <div
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl font-dm font-medium text-sm text-primary-text/25 cursor-not-allowed select-none"
              >
                <item.icon className="w-4 h-4 shrink-0" strokeWidth={1.8} />
                {item.label}
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-primary-text/5 text-primary-text/30">
                  Soon
                </span>
              </div>
              <div className="absolute left-full top-1/2 -translate-y-1/2 ml-2 px-2.5 py-1 bg-gray-900/90 text-white text-xs font-dm rounded-lg opacity-0 group-hover/soon:opacity-100 transition-opacity duration-200 whitespace-nowrap pointer-events-none z-50">
                Coming soon
              </div>
            </motion.div>
          ))}
        </GlassCard>

        {/* User + Logout */}
        <motion.div variants={itemVariants}>
          <GlassCard intensity="sm" className="p-3">
            {user && (
              <div className="flex items-center gap-3 px-1 pb-3 mb-2 border-b border-brand/8">
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-400 to-teal-700 flex items-center justify-center text-white font-sora font-bold text-sm shadow-md shadow-teal-700/20">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="font-sora font-semibold text-sm text-primary-text truncate">
                    {user.username}
                  </p>
                  <p className="font-dm text-xs text-primary-text/50 truncate">
                    {user.email}
                  </p>
                </div>
              </div>
            )}
            <button
              onClick={() => setShowSignOutModal(true)}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-dm font-medium text-primary-text/60 hover:text-rose-600 hover:bg-rose-50/60 transition-all duration-200 group"
            >
              <motion.span
                whileHover={{ x: 2 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}
                className="inline-flex"
              >
                <LogOut className="w-4 h-4" />
              </motion.span>
              Sign out
            </button>
          </GlassCard>
        </motion.div>
      </motion.aside>

      {/* Sign out confirmation modal */}
      <AnimatePresence>
        {showSignOutModal && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-brand/10 backdrop-blur-sm"
              onClick={() => setShowSignOutModal(false)}
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            >
              <GlassCard
                intensity="lg"
                className="w-full max-w-sm pointer-events-auto p-6 flex flex-col gap-5"
              >
                {/* Icon + title */}
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-rose-500" strokeWidth={1.8} />
                  </div>
                  <div>
                    <h2 className="font-sora font-bold text-primary-text">
                      Sign out?
                    </h2>
                    <p className="font-dm text-sm text-primary-text/55 mt-1">
                      Are you sure you want to sign out of your workspace?
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowSignOutModal(false)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-dm font-medium text-primary-text/60 hover:bg-brand/8 hover:text-primary-text transition-all duration-200"
                  >
                    Cancel
                  </button>
                  <motion.button
                    onClick={() => {
                      setShowSignOutModal(false);
                      logout();
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    className="flex-1 py-2.5 rounded-xl text-sm font-dm font-semibold bg-rose-500 text-white hover:bg-rose-600 shadow-md shadow-rose-500/20 transition-colors duration-200"
                  >
                    Sign out
                  </motion.button>
                </div>
              </GlassCard>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
