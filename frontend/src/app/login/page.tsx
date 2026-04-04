"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { Sparkles, Eye, EyeOff, AlertCircle } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Input from "@/components/ui/Input";
import { Spinner } from "@/components/ui/AnimatedIcons";
import { useAuth } from "@/hooks/useAuth";

const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

type FormData = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    setLoginError(null);
    try {
      await login(data.email, data.password);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Invalid credentials";
      setLoginError(msg);
      resetField("password");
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
        {/* Logo */}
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
            Welcome back
          </h1>
          <p className="font-dm text-sm text-primary-text/55 mb-7">
            Sign in to your workspace
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {/* Error message above email */}
            {loginError && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-rose-50/80 border border-rose-200/60 text-rose-600"
              >
                <AlertCircle className="w-4 h-4 shrink-0" />
                <p className="font-dm text-xs font-medium">{loginError}</p>
              </motion.div>
            )}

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
              className="mt-2 flex items-center justify-center gap-2 w-full py-3 rounded-xl font-dm font-semibold text-sm bg-brand text-white shadow-lg shadow-teal-900/20 hover:bg-brand-dark disabled:opacity-60 transition-colors duration-200"
            >
              {isSubmitting ? (
                <>
                  <Spinner className="w-4 h-4" />
                  Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </motion.button>
          </form>

          <p className="mt-6 text-center font-dm text-sm text-primary-text/50">
            No account?{" "}
            <Link
              href="/register"
              className="font-semibold text-primary-text hover:underline"
            >
              Create one
            </Link>
          </p>
        </GlassCard>
      </motion.div>
    </div>
  );
}
