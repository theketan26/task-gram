import { Router } from "express";
import { register, login, refresh, logout } from "../controllers/auth.controller";

const router = Router();

// POST /auth/register
router.post("/register", register);

// POST /auth/login
router.post("/login", login);

// POST /auth/refresh  – reads HttpOnly cookie, returns new access token
router.post("/refresh", refresh);

// POST /auth/logout   – clears the HttpOnly refresh token cookie
router.post("/logout", logout);

export default router;
