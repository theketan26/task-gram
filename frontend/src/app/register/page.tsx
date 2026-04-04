"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Sparkles, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import GlassCard from "@/components/ui/GlassCard";
import { Spinner } from "@/components/ui/AnimatedIcons";
import { useAuth } from "@/hooks/useAuth";

const schema = z.object({
  email: z.string().email("Invalid email"),
  username: z
    .string()
    .min(3, "At least 3 characters")
    .max(30, "Max 30 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Letters, numbers, and underscores only"),
  password: z
    .string()
    .min(8, "At least 8 characters")
    .regex(/[A-Z]/, "Must include an uppercase letter")
    .regex(/[0-9]/, "Must include a number"),
});

type FormData = z.infer<typeof schema>;

const inputCls =
  "w-full bg-white/50 border border-white/40 rounded-xl px-4 py-3 text-sm font-dm text-[#134e4a] placeholder:text-[#134e4a]/35 focus:outline-none focus:ring-2 focus:ring-[#134e4a]/20 focus:border-[#134e4a]/30 transition-all duration-200";

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await registerUser(data.email, data.username, data.password);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Registration failed";
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e0f2f1] via-[#f3e5f5] to-[#e8f5e9] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="w-full max-w-md"
      >
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-[#134e4a] flex items-center justify-center shadow-lg shadow-teal-900/30">
            <Sparkles className="w-5 h-5 text-white" strokeWidth={1.8} />
          </div>
          <span className="font-sora text-2xl font-bold text-[#134e4a]">
            Taskgram
          </span>
        </div>

        <GlassCard intensity="lg" className="p-8">
          <h1 className="font-sora text-2xl font-bold text-[#134e4a] mb-1">
            Create account
          </h1>
          <p className="font-dm text-sm text-[#134e4a]/55 mb-7">
            Start organizing your tasks today
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div>
              <label className="block font-dm text-xs font-semibold text-[#134e4a]/60 uppercase tracking-widest mb-1.5">
                Email
              </label>
              <input
                {...register("email")}
                type="email"
                placeholder="you@example.com"
                className={inputCls}
              />
              {errors.email && (
                <p className="mt-1 text-xs font-dm text-rose-500">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block font-dm text-xs font-semibold text-[#134e4a]/60 uppercase tracking-widest mb-1.5">
                Username
              </label>
              <input
                {...register("username")}
                placeholder="your_handle"
                className={inputCls}
              />
              {errors.username && (
                <p className="mt-1 text-xs font-dm text-rose-500">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div>
              <label className="block font-dm text-xs font-semibold text-[#134e4a]/60 uppercase tracking-widest mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className={`${inputCls} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#134e4a]/40 hover:text-[#134e4a] transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-dm text-rose-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className="mt-2 flex items-center justify-center gap-2 w-full py-3 rounded-xl font-dm font-semibold text-sm bg-[#134e4a] text-white shadow-lg shadow-teal-900/20 hover:bg-[#0d3d3a] disabled:opacity-60 transition-colors duration-200"
            >
              {isSubmitting ? (
                <>
                  <Spinner className="w-4 h-4" />
                  Creating account…
                </>
              ) : (
                "Create account"
              )}
            </motion.button>
          </form>

          <p className="mt-6 text-center font-dm text-sm text-[#134e4a]/50">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-[#134e4a] hover:underline"
            >
              Sign in
            </Link>
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
