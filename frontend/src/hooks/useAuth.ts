"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import {
  getCookie,
  setCookie,
  deleteCookie,
  decodeJwtPayload,
} from "@/lib/cookies";
import type { User } from "@/types";

// Access token cookie expires with the backend's 15-min window
const TOKEN_MAX_AGE = 15 * 60;
// User cookie kept for the session — expires with the refresh token (7 days)
const USER_MAX_AGE = 7 * 24 * 60 * 60;

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

function saveSession(accessToken: string, user: User) {
  setCookie("accessToken", accessToken, TOKEN_MAX_AGE);
  setCookie("user", JSON.stringify(user), USER_MAX_AGE);
}

function clearSession() {
  deleteCookie("accessToken");
  deleteCookie("user");
}

function readSession(): { accessToken: string | null; user: User | null } {
  const accessToken = getCookie("accessToken");
  const raw = getCookie("user");
  let user: User | null = null;
  if (raw) {
    try {
      user = JSON.parse(raw) as User;
    } catch {
      user = null;
    }
  }
  return { accessToken, user };
}

export function useAuth() {
  const router = useRouter();
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
  });

  // Hydrate from cookies on mount
  useEffect(() => {
    const { accessToken, user } = readSession();
    if (accessToken && user) {
      setState({ user, isLoading: false, isAuthenticated: true });
    } else {
      setState({ user: null, isLoading: false, isAuthenticated: false });
    }
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      // Backend returns only { accessToken }
      const { accessToken } = await authApi.login({ email, password });

      // Decode payload to get id + email; username isn't in the JWT
      // so fall back to the email prefix
      const payload = decodeJwtPayload(accessToken);
      const user: User = {
        id: payload?.sub ?? "",
        email: payload?.email ?? email,
        username: payload?.email?.split("@")[0] ?? email,
        createdAt: new Date().toISOString(),
      };

      saveSession(accessToken, user);
      setState({ user, isLoading: false, isAuthenticated: true });
      router.push("/dashboard");
    },
    [router]
  );

  const register = useCallback(
    async (email: string, username: string, password: string) => {
      // Step 1: create the account — returns { message, user }
      await authApi.register({ email, username, password });

      // Step 2: log in immediately to get the access token
      const { accessToken } = await authApi.login({ email, password });

      const user: User = {
        id: decodeJwtPayload(accessToken)?.sub ?? "",
        email,
        username,
        createdAt: new Date().toISOString(),
      };

      saveSession(accessToken, user);
      setState({ user, isLoading: false, isAuthenticated: true });
      router.push("/dashboard");
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      clearSession();
      setState({ user: null, isLoading: false, isAuthenticated: false });
      router.push("/login");
    }
  }, [router]);

  return { ...state, login, register, logout };
}
