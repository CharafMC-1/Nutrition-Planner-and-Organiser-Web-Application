import { Router } from "express";

import { register, login, me, logout } from "./controller.ts";

import { authenticate } from "../../middlewares/auth.ts";
import { rateLimit } from "../../middlewares/rateLimit.ts";

const router = Router();

// Limit new accounts per address per hour (REGISTER_RATE_LIMIT_MAX, default 10)
const registerLimit = Number(process.env.REGISTER_RATE_LIMIT_MAX ?? 10);

router.post("/register", rateLimit(registerLimit, 60 * 60 * 1000, "Too many sign-up attempts. Please try again later."), register);

router.post("/login", login);

router.get("/me", authenticate, me);

router.post("/logout", logout);

export default router;
