"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ListChecks,
  LogOut,
  Sparkles,
} from "lucide-react";
import { SidebarIcon } from "@/components/ui/AnimatedIcons";
import GlassCard from "@/components/ui/GlassCard";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "All Tasks", href: "/dashboard/tasks", icon: ListChecks },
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

  return (
    <motion.aside
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="w-64 shrink-0 h-screen sticky top-0 flex flex-col gap-4 p-4"
    >
      {/* Logo */}
      <motion.div variants={itemVariants} className="px-2 pt-2 pb-1">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#134e4a] flex items-center justify-center shadow-lg shadow-teal-900/30">
            <Sparkles className="w-5 h-5 text-white" strokeWidth={1.8} />
          </div>
          <div>
            <span className="font-sora text-lg font-bold tracking-tight text-[#134e4a]">
              Task
            </span>
            <span className="font-sora text-lg font-bold tracking-tight text-[#134e4a]/40">
              gram
            </span>
          </div>
        </div>
      </motion.div>

      {/* Nav */}
      <GlassCard intensity="sm" className="flex-1 p-3 flex flex-col gap-1">
        <p className="px-3 pb-2 text-[10px] font-semibold tracking-widest uppercase text-[#134e4a]/40 font-dm">
          Navigation
        </p>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <motion.div key={item.href} variants={itemVariants}>
              <Link
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl font-dm font-medium text-sm transition-all duration-200",
                  isActive
                    ? "bg-[#134e4a] text-white shadow-md shadow-teal-900/20"
                    : "text-[#134e4a]/70 hover:bg-[#134e4a]/8 hover:text-[#134e4a]"
                )}
              >
                <SidebarIcon
                  icon={item.icon}
                  isActive={isActive}
                  className={isActive ? "text-white" : "text-[#134e4a]/60"}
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
      </GlassCard>

      {/* User + Logout */}
      <motion.div variants={itemVariants}>
        <GlassCard intensity="sm" className="p-3">
          {user && (
            <div className="flex items-center gap-3 px-1 pb-3 mb-2 border-b border-[#134e4a]/8">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-400 to-teal-700 flex items-center justify-center text-white font-sora font-bold text-sm shadow-md shadow-teal-700/20">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-sora font-semibold text-sm text-[#134e4a] truncate">
                  {user.username}
                </p>
                <p className="font-dm text-xs text-[#134e4a]/50 truncate">
                  {user.email}
                </p>
              </div>
            </div>
          )}
          <button
            onClick={() => logout()}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-dm font-medium text-[#134e4a]/60 hover:text-rose-600 hover:bg-rose-50/60 transition-all duration-200 group"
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
  );
}
