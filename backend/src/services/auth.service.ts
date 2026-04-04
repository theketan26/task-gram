import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import type { RegisterInput, LoginInput } from "../validators/auth.validator";

const SALT_ROUNDS = 12;

function getEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Missing required environment variable: ${key}`);
  return value;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface JwtPayload {
  sub: string;
  email: string;
  username: string;
  iat?: number;
  exp?: number;
}

function signAccessToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
  return jwt.sign(payload, getEnv("ACCESS_TOKEN_SECRET"), {
    expiresIn: (process.env["ACCESS_TOKEN_EXPIRES_IN"] as jwt.SignOptions["expiresIn"]) ?? "15m",
  });
}

function signRefreshToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
  return jwt.sign(payload, getEnv("REFRESH_TOKEN_SECRET"), {
    expiresIn: (process.env["REFRESH_TOKEN_EXPIRES_IN"] as jwt.SignOptions["expiresIn"]) ?? "7d",
  });
}

export async function registerUser(input: RegisterInput): Promise<{ id: string; email: string; username: string }> {
  const existing = await prisma.user.findFirst({
    where: { OR: [{ email: input.email }, { username: input.username }] },
  });

  if (existing) {
    const field = existing.email === input.email ? "Email" : "Username";
    const err = new Error(`${field} is already in use`);
    (err as NodeJS.ErrnoException).code = "CONFLICT";
    throw err;
  }

  const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: { email: input.email, username: input.username, passwordHash },
    select: { id: true, email: true, username: true },
  });

  return user;
}

export async function loginUser(input: LoginInput): Promise<TokenPair> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  if (!user) {
    throw Object.assign(new Error("Invalid credentials"), { code: "UNAUTHORIZED" });
  }

  const passwordMatch = await bcrypt.compare(input.password, user.passwordHash);
  if (!passwordMatch) {
    throw Object.assign(new Error("Invalid credentials"), { code: "UNAUTHORIZED" });
  }

  const payload: Omit<JwtPayload, "iat" | "exp"> = { sub: user.id, email: user.email, username: user.username };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

export function refreshTokens(refreshToken: string): TokenPair {
  let decoded: JwtPayload;

  try {
    decoded = jwt.verify(refreshToken, getEnv("REFRESH_TOKEN_SECRET")) as JwtPayload;
  } catch {
    throw Object.assign(new Error("Invalid or expired refresh token"), { code: "UNAUTHORIZED" });
  }

  const payload: Omit<JwtPayload, "iat" | "exp"> = { sub: decoded.sub, email: decoded.email, username: decoded.username };
  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

export function verifyAccessToken(token: string): JwtPayload {
  try {
    return jwt.verify(token, getEnv("ACCESS_TOKEN_SECRET")) as JwtPayload;
  } catch {
    throw Object.assign(new Error("Invalid or expired access token"), { code: "UNAUTHORIZED" });
  }
}
