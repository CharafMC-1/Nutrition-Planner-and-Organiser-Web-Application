import { Router } from "express";
import { weights, addWeight, deleteWeightEntry, history, summary } from "./controller.ts";
import { authenticate } from "../../middlewares/auth.ts";

const router = Router();

router.use(authenticate);

router.get("/weight", weights);
router.post("/weight", addWeight);
router.delete("/weight/:id", deleteWeightEntry);
router.get("/history", history);
router.get("/summary", summary);

export default router;
