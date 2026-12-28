import { Router } from "express";

import { createProfile, getProfile, updateProfile, deleteProfile } from "./controller.ts";

import { authenticate } from "../../middlewares/auth.ts";


const router = Router();


router.use(authenticate);


router.post("/", createProfile);

router.get("/", getProfile);

router.patch("/", updateProfile);

router.delete("/", deleteProfile);


export default router;