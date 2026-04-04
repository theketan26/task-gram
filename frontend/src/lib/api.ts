import axios from "axios";
import type {
  CreateTaskData,
  PaginatedTasksResponse,
  Task,
  TaskFilters,
  UpdateTaskData,
} from "@/types";
import { getCookie, setCookie, deleteCookie } from "@/lib/cookies";

// Access token lives in a JS-readable cookie (15 min matches backend expiry)
const ACCESS_TOKEN_COOKIE = "accessToken";
const ACCESS_TOKEN_MAX_AGE = 15 * 60; // 900 s

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

const api = axios.create({
  baseURL: `${BASE_URL}`,
  withCredentials: true, // sends the HttpOnly refreshToken cookie automatically
  headers: { "Content-Type": "application/json" },
});

// Attach access token from cookie on every request
api.interceptors.request.use((config) => {
  const token = getCookie(ACCESS_TOKEN_COOKIE);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On 401, try to refresh once then redirect to /login.
// Skip the refresh logic for auth endpoints — a 401 from /auth/login means
// wrong credentials, not an expired token. Without this guard the interceptor
// would fire, attempt a refresh, fail, and do a full page reload via
// window.location.href which wipes the form state.
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuthRoute = (original?.url as string | undefined)?.includes("/auth/");
    if (error.response?.status === 401 && !original._retry && !isAuthRoute) {
      original._retry = true;
      try {
        const { data } = await axios.post<{ accessToken: string }>(
          `${BASE_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        setCookie(ACCESS_TOKEN_COOKIE, data.accessToken, ACCESS_TOKEN_MAX_AGE);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch {
        deleteCookie(ACCESS_TOKEN_COOKIE);
        deleteCookie("user");
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  // Returns { message, user: { id, email, username } } — no token
  register: (data: { email: string; username: string; password: string }) =>
    api
      .post<{ message: string; user: { id: string; email: string; username: string } }>(
        "/auth/register",
        data
      )
      .then((r) => r.data),

  // Returns { accessToken } only — refresh token set as HttpOnly cookie
  login: (data: { email: string; password: string }) =>
    api.post<{ accessToken: string }>("/auth/login", data).then((r) => r.data),

  logout: () => api.post("/auth/logout").then((r) => r.data),

  refresh: () =>
    api.post<{ accessToken: string }>("/auth/refresh").then((r) => r.data),
};

// ─── Tasks ────────────────────────────────────────────────────────────────────

export const tasksApi = {
  list: (filters?: TaskFilters) =>
    api
      .get<PaginatedTasksResponse>("/tasks", { params: filters })
      .then((r) => r.data),

  get: (id: string) => api.get<Task>(`/tasks/${id}`).then((r) => r.data),

  create: (data: CreateTaskData) =>
    api.post<Task>("/tasks", data).then((r) => r.data),

  update: (id: string, data: UpdateTaskData) =>
    api.patch<Task>(`/tasks/${id}`, data).then((r) => r.data),

  delete: (id: string) => api.delete(`/tasks/${id}`).then((r) => r.data),

  toggle: (id: string) =>
    api.patch<Task>(`/tasks/${id}/toggle`).then((r) => r.data),
};

export default api;
