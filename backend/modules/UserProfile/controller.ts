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