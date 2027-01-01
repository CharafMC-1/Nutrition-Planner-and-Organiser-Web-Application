import { Router } from "express";

import { analyzeMeal } from "./controller.ts";

import { authenticate } from "../../middlewares/auth.ts";
import { imageUpload } from "../../middlewares/imageUpload.ts";


const router = Router();


router.use(authenticate);


router.post("/analyze-meal", imageUpload, analyzeMeal);


export default router;