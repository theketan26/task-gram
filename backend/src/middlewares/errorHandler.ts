import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

interface AppError extends Error {
  code?: string;
  statusCode?: number;
}

export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Zod validation errors → 422 Unprocessable Entity
  if (err instanceof ZodError) {
    res.status(422).json({
      message: "Validation failed",
      errors: err.issues.map((e) => ({
        field: e.path.map(String).join("."),
        message: e.message,
      })),
    });
    return;
  }

  // Map custom error codes to HTTP status codes
  const statusByCode: Record<string, number> = {
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    UNPROCESSABLE: 422,
  };

  const status = err.statusCode ?? (err.code ? (statusByCode[err.code] ?? 500) : 500);
  const message = status < 500 ? err.message : "Internal Server Error";

  if (status >= 500) {
    console.error("[Error]", err);
  }

  res.status(status).json({ message });
}
