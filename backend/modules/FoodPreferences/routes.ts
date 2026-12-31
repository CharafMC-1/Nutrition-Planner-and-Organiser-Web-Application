import { Router } from "express";

import { getMyPreferences, saveMyPreferences } from "./controller.ts";

import { authenticate } from "../../middlewares/auth.ts";

const router = Router();

router.use(authenticate);

router.get("/me", getMyPreferences);

router.put("/me", saveMyPreferences);

export default router;
