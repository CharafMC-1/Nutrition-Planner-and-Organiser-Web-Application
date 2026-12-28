import { Router } from "express";

import { register, login, me, logout } from "./controller.ts";

import { authenticate } from "../../middlewares/auth.ts";

const router = Router();

router.post("/register", register);

router.post("/login", login);

router.get("/me", authenticate, me);

router.post("/logout", logout);

export default router;