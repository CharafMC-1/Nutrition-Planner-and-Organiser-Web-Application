import type { Request, Response, NextFunction } from "express";

import { CreateProfileRequest } from "../../dto/UserProfileDTOs/createProfileRequest.ts";
import { UpdateProfileRequest } from "../../dto/UserProfileDTOs/updateProfileRequest.ts";

import {createUserProfile, getUserProfile, updateUserProfile, deleteUserProfile} from "./service.ts";


// Create Profile
export async function createProfile(req: Request, res: Response, next: NextFunction) {
    try {
        const data = CreateProfileRequest.parse(req.body);

        const profile = await createUserProfile(req.userId!, data);

        if (!profile) {
            return res.status(409).json({
                message: "Profile already exists"
            });
        }

        res.status(201).json({
            profile: profile
        });

    } catch (error) {
        next(error);
    }
}


// Get Profile
export async function getProfile(req: Request, res: Response, next: NextFunction) {
    try {
        const profile = await getUserProfile(req.userId!);

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        res.status(200).json({
            profile: profile
        });

    } catch (error) {
        next(error);
    }
}


// Update Profile
export async function updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
        const data = UpdateProfileRequest.parse(req.body);

        const profile = await updateUserProfile(req.userId!, data);

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        res.status(200).json({
            profile: profile
        });

    } catch (error) {
        next(error);
    }
}


// Delete Profile
export async function deleteProfile(req: Request, res: Response, next: NextFunction) {
    try {
        const profile = await deleteUserProfile(req.userId!);

        if (!profile) {
            return res.status(404).json({
                message: "Profile not found"
            });
        }

        res.status(200).json({
            message: "Profile deleted successfully"
        });

    } catch (error) {
        next(error);
    }
}

// ---------------------------------------------------------------------------
// Personal profile page
// ---------------------------------------------------------------------------

import { UpdatePersonalRequest } from "../../dto/UserProfileDTOs/personalProfileRequest.ts";
import {
    getPersonalProfile,
    updatePersonalProfile,
    detectImageType,
    setAvatar,
    getAvatar,
    removeAvatar
} from "./service.ts";

// Get Personal Profile
export async function getPersonal(req: Request, res: Response, next: NextFunction) {
    try {
        const profile = await getPersonalProfile(req.userId!);

        if (!profile) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            profile: profile
        });

    } catch (error) {
        next(error);
    }
}


// Update Personal Profile
export async function updatePersonal(req: Request, res: Response, next: NextFunction) {
    try {
        const data = UpdatePersonalRequest.parse(req.body);

        const result = await updatePersonalProfile(req.userId!, data);

        if (result.error === "EMAIL_TAKEN") {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        if (result.error === "PROFILE_REQUIRED") {
            return res.status(409).json({
                message: "Complete onboarding before saving sex or date of birth"
            });
        }

        res.status(200).json({
            profile: result.profile
        });

    } catch (error) {
        next(error);
    }
}


// Upload Profile Photo (raw JPEG/PNG bytes, at most 5 MB)
export async function uploadAvatar(req: Request, res: Response, next: NextFunction) {
    try {
        const image = req.body;

        if (!Buffer.isBuffer(image) || image.length === 0) {
            return res.status(415).json({
                message: "Send a JPG or PNG image"
            });
        }

        const type = detectImageType(image);

        if (!type) {
            return res.status(415).json({
                message: "Only JPG and PNG images are allowed"
            });
        }

        await setAvatar(req.userId!, image, type);

        res.status(200).json({
            message: "Photo saved"
        });

    } catch (error) {
        next(error);
    }
}


// Get Profile Photo
export async function getAvatarImage(req: Request, res: Response, next: NextFunction) {
    try {
        const avatar = await getAvatar(req.userId!);

        if (!avatar) {
            return res.status(404).json({
                message: "No profile photo"
            });
        }

        res.setHeader("Content-Type", avatar.avatar_type);
        res.setHeader("Cache-Control", "private, max-age=0, must-revalidate");
        res.status(200).send(avatar.avatar);

    } catch (error) {
        next(error);
    }
}


// Remove Profile Photo
export async function deleteAvatarImage(req: Request, res: Response, next: NextFunction) {
    try {
        await removeAvatar(req.userId!);

        res.status(200).json({
            message: "Photo removed"
        });

    } catch (error) {
        next(error);
    }
}
