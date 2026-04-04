"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface GlassCardProps extends Omit<HTMLMotionProps<"div">, "children"> {
  children: React.ReactNode;
  hover?: boolean;
  intensity?: "sm" | "md" | "lg";
  className?: string;
}

const intensityMap = {
  sm: "bg-white/50 backdrop-blur-md border border-white/20 shadow-glass-sm",
  md: "bg-white/70 backdrop-blur-xl border border-white/20 shadow-glass",
  lg: "bg-white/80 backdrop-blur-2xl border border-white/30 shadow-glass",
};

export default function GlassCard({
  children,
  hover = false,
  intensity = "md",
  className,
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        "rounded-2xl",
        intensityMap[intensity],
        hover && "transition-shadow duration-300 cursor-pointer",
        className
      )}
      whileHover={
        hover
          ? {
              boxShadow:
                "0 16px 48px rgba(19,78,74,0.14), inset 0 1px 0 rgba(255,255,255,0.8)",
              y: -2,
            }
          : undefined
      }
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
