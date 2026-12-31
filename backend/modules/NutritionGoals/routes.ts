import { Router } from "express";

import { getMyGoal, preview, saveMyGoal, complete } from "./controller.ts";

import { authenticate } from "../../middlewares/auth.ts";

const router = Router();

router.use(authenticate);

router.get("/me", getMyGoal);

router.put("/me", saveMyGoal);

router.post("/preview", preview);

router.post("/complete", complete);

export default router;
