import express, { Router } from "express";

import {
    createProfile, getProfile, updateProfile, deleteProfile,
    getPersonal, updatePersonal, uploadAvatar, getAvatarImage, deleteAvatarImage
} from "./controller.ts";

import { authenticate } from "../../middlewares/auth.ts";


const router = Router();


router.use(authenticate);


// Personal profile page (account + settings + profile in one view)
router.get("/personal", getPersonal);

router.patch("/personal", updatePersonal);

// Profile photo: raw image body, at most 5 MB
router.put("/avatar", express.raw({ type: ["image/jpeg", "image/png"], limit: "5mb" }), uploadAvatar);

router.get("/avatar", getAvatarImage);

router.delete("/avatar", deleteAvatarImage);

router.post("/", createProfile);

router.get("/", getProfile);

router.patch("/", updateProfile);

router.delete("/", deleteProfile);


export default router;