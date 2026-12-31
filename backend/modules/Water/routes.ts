import { Router } from "express";
import { day, range, add, edit, remove, reminders } from "./controller.ts";
import { authenticate } from "../../middlewares/auth.ts";

const router = Router();

router.use(authenticate);

router.get("/", day);
router.get("/range", range);
router.post("/entries", add);
router.put("/entries/:id", edit);
router.delete("/entries/:id", remove);
router.put("/reminders", reminders);

export default router;
