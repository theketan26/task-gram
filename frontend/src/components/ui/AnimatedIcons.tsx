"use client";

import { motion, useAnimation, useMotionValue, useTransform } from "framer-motion";
import { useEffect, type SVGProps } from "react";

// ─── Animated Trash Icon ──────────────────────────────────────────────────────
// Lid opens upward on hover
export function AnimatedTrashIcon({
  className,
  hovered,
}: {
  className?: string;
  hovered?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Lid */}
      <motion.g
        animate={hovered ? { rotate: -25, y: -3, x: -1 } : { rotate: 0, y: 0, x: 0 }}
        style={{ originX: "50%", originY: "100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <path d="M3 6h18" />
        <path d="M8 6V4h8v2" />
      </motion.g>
      {/* Body */}
      <motion.path
        d="M19 6l-1 14H6L5 6"
        animate={hovered ? { scaleY: 1.05 } : { scaleY: 1 }}
        style={{ originY: "0%" }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

// ─── Animated Check Icon ──────────────────────────────────────────────────────
// Circle + checkmark draw themselves in; scales on toggle
export function AnimatedCheckIcon({
  checked,
  className,
}: {
  checked: boolean;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Background circle */}
      <motion.circle
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        animate={
          checked
            ? { stroke: "#0d9488", fill: "#0d948820" }
            : { stroke: "#94a3b8", fill: "transparent" }
        }
        transition={{ duration: 0.3 }}
      />
      {/* Checkmark path */}
      <motion.path
        d="M7 12.5l3.5 3.5 6.5-7"
        stroke="currentColor"
        initial={{ pathLength: 0, opacity: 0 }}
        animate={
          checked
            ? { pathLength: 1, opacity: 1, stroke: "#0d9488" }
            : { pathLength: 0, opacity: 0, stroke: "#0d9488" }
        }
        transition={{ duration: 0.35, ease: "easeOut" }}
      />
    </svg>
  );
}

// ─── Animated Plus Icon ───────────────────────────────────────────────────────
// Rotates 90° and scales on hover
export function AnimatedPlusIcon({ className }: { className?: string }) {
  return (
    <motion.svg
      xmlns="http://www.w3.org/2000/svg"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      whileHover={{ rotate: 90, scale: 1.15 }}
      transition={{ type: "spring", stiffness: 400, damping: 20 }}
    >
      <path d="M12 5v14M5 12h14" />
    </motion.svg>
  );
}

// ─── Animated Sidebar Icon ────────────────────────────────────────────────────
// Scale + gentle float on hover; also shifts accent color
export function SidebarIcon({
  icon: Icon,
  isActive,
  className,
}: {
  icon: React.ComponentType<SVGProps<SVGSVGElement>>;
  isActive?: boolean;
  className?: string;
}) {
  return (
    <motion.span
      whileHover={{ scale: 1.18, y: -1 }}
      animate={isActive ? { scale: 1.05 } : { scale: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 22 }}
      className="inline-flex"
    >
      <Icon
        width={20}
        height={20}
        className={className}
        strokeWidth={isActive ? 2.5 : 2}
      />
    </motion.span>
  );
}

// ─── Spinner ──────────────────────────────────────────────────────────────────
export function Spinner({ className }: { className?: string }) {
  return (
    <motion.div
      className={`inline-block rounded-full border-2 border-current border-t-transparent ${className ?? "w-4 h-4"}`}
      animate={{ rotate: 360 }}
      transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }}
    />
  );
}

// ─── Animated Stats Number ────────────────────────────────────────────────────
export function AnimatedNumber({ value }: { value: number }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, Math.round);
  const controls = useAnimation();

  useEffect(() => {
    controls.start({ opacity: 1 });
    count.set(0);
    const animation = async () => {
      await new Promise<void>((resolve) => {
        const start = performance.now();
        const duration = 800;
        const tick = (now: number) => {
          const elapsed = now - start;
          const progress = Math.min(elapsed / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          count.set(Math.round(eased * value));
          if (progress < 1) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });
    };
    animation();
  }, [value, count, controls]);

  return <motion.span>{rounded}</motion.span>;
}
