import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes";
import taskRoutes from "./routes/task.routes";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

// CORS
const rawOrigin = process.env.CORS_ORIGIN ?? "";
const allowedOrigins = rawOrigin.split(",").map((o) => o.trim()).filter(Boolean);

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow server-to-server requests (no origin header)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: origin '${origin}' not allowed`));
  },
  credentials: true,
};

// Handle OPTIONS preflight for all routes first
app.options("/{*path}", cors(corsOptions));
app.use(cors(corsOptions));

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
