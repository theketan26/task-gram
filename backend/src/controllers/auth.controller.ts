import type { Request, Response, NextFunction } from "express";
import { registerSchema, loginSchema } from "../validators/auth.validator";
import { registerUser, loginUser, refreshTokens } from "../services/auth.service";

const REFRESH_COOKIE = "refreshToken";

const cookieOptions = {
  httpOnly: true,
  secure: process.env["NODE_ENV"] === "production",
  sameSite: "strict" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
  path: "/",
};

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = registerSchema.parse(req.body);
    const user = await registerUser(input);
    res.status(201).json({ message: "User registered successfully", user });
  } catch (err) {
    next(err);
  }
}

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = loginSchema.parse(req.body);
    const { accessToken, refreshToken } = await loginUser(input);

    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions);
    res.status(200).json({ accessToken });
  } catch (err) {
    next(err);
  }
}

export async function refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const token: string | undefined = req.cookies[REFRESH_COOKIE] as string | undefined;

    if (!token) {
      res.status(401).json({ message: "Refresh token missing" });
      return;
    }

    const { accessToken, refreshToken } = refreshTokens(token);

    // Rotate the refresh token
    res.cookie(REFRESH_COOKIE, refreshToken, cookieOptions);
    res.status(200).json({ accessToken });
  } catch (err) {
    next(err);
  }
}

export function logout(_req: Request, res: Response): void {
  res.clearCookie(REFRESH_COOKIE, { httpOnly: true, path: "/" });
  res.status(200).json({ message: "Logged out successfully" });
}
