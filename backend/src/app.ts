import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes";
import taskRoutes from "./routes/task.routes";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

// CORS
app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parsing (required for HttpOnly refresh token)
app.use(cookieParser());

// Health check
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// API routes
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);

// 404 handler – must come after all routes
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global error handler – must be last
app.use(errorHandler);

export default app;
