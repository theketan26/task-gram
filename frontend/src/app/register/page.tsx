"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Sparkles, Eye, EyeOff, Check, X } from "lucide-react";
import { toast } from "sonner";
import GlassCard from "@/components/ui/GlassCard";
import Input from "@/components/ui/Input";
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
    .regex(/[0-9]/, "Must include a number")
    .regex(/[^A-Za-z0-9]/, "Must include a symbol"),
});

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const passwordValue = watch("password") ?? "";

  const passwordChecks = [
    { label: "At least 8 characters", met: passwordValue.length >= 8 },
    { label: "At least 1 uppercase letter", met: /[A-Z]/.test(passwordValue) },
    { label: "At least 1 number", met: /[0-9]/.test(passwordValue) },
    { label: "At least 1 symbol", met: /[^A-Za-z0-9]/.test(passwordValue) },
  ];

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
    <div className="min-h-screen bg-gradient-to-br from-page-from via-page-via to-page-to flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
        className="w-full max-w-md"
      >
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-brand flex items-center justify-center shadow-lg shadow-teal-900/30">
            <Sparkles className="w-5 h-5 text-white" strokeWidth={1.8} />
          </div>
          <span className="font-sora text-2xl font-bold text-primary-text">
            Taskgram
          </span>
        </div>

        <GlassCard intensity="lg" className="p-8">
          <h1 className="font-sora text-2xl font-bold text-primary-text mb-1">
            Create account
          </h1>
          <p className="font-dm text-sm text-primary-text/55 mb-7">
            Start organizing your tasks today
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div>
              <label className="block font-dm text-xs font-semibold text-primary-text/60 uppercase tracking-widest mb-1.5">
                Email
              </label>
              <Input
                {...register("email")}
                type="email"
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-xs font-dm text-rose-500">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label className="block font-dm text-xs font-semibold text-primary-text/60 uppercase tracking-widest mb-1.5">
                Username
              </label>
              <Input
                {...register("username")}
                placeholder="your_handle"
              />
              {errors.username && (
                <p className="mt-1 text-xs font-dm text-rose-500">
                  {errors.username.message}
                </p>
              )}
            </div>

            <div>
              <label className="block font-dm text-xs font-semibold text-primary-text/60 uppercase tracking-widest mb-1.5">
                Password
              </label>
              <div className="relative">
                <Input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-text/40 hover:text-primary-text transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Real-time password checklist */}
              {passwordValue.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-2.5 flex flex-col gap-1.5 px-1"
                >
                  {passwordChecks.map((check) => (
                    <div key={check.label} className="flex items-center gap-2">
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors duration-200 ${
                          check.met
                            ? "bg-emerald-100 text-emerald-600"
                            : "bg-rose-50 text-rose-400"
                        }`}
                      >
                        {check.met ? (
                          <Check className="w-2.5 h-2.5" strokeWidth={2.5} />
                        ) : (
                          <X className="w-2.5 h-2.5" strokeWidth={2.5} />
                        )}
                      </span>
                      <span
                        className={`font-dm text-xs transition-colors duration-200 ${
                          check.met ? "text-emerald-600" : "text-primary-text/50"
                        }`}
                      >
                        {check.label}
                      </span>
                    </div>
                  ))}
                </motion.div>
              )}

              {errors.password && !passwordValue && (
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
              className="mt-2 flex items-center justify-center gap-2 w-full py-3 rounded-xl font-dm font-semibold text-sm bg-brand text-white shadow-lg shadow-teal-900/20 hover:bg-brand-dark disabled:opacity-60 transition-colors duration-200"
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

          <p className="mt-6 text-center font-dm text-sm text-primary-text/50">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary-text hover:underline"
            >
              Sign in
            </Link>
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
