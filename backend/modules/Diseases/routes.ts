import { Router } from "express";

import {
    getAllDiseases,
    getUserDiseases,
    addUserDiseases,
    removeUserDisease
} from "./controller.ts";

import { authenticate } from "../../middlewares/auth.ts";


const router = Router();


router.use(authenticate);


router.get("/", getAllDiseases);

router.get("/me", getUserDiseases);

router.post("/me", addUserDiseases);

router.delete("/me/:id", removeUserDisease);


export default router;