import { Router } from "express";

import { getAllAllergies, getUserAllergies, addUserAllergies, removeUserAllergy } from "./controller.ts";

import { authenticate } from "../../middlewares/auth.ts";

const router = Router();

router.use(authenticate);

router.get("/", getAllAllergies);

//routes specific for the user
router.get("/me", getUserAllergies);

router.post("/me", addUserAllergies);

router.delete("/me/:id", removeUserAllergy);

export default router;
