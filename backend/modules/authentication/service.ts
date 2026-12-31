import argon2 from "argon2";
import jwt from "jsonwebtoken";

import type { LoginData } from "../../dto/AuthenticationDTOs/loginRequest.ts";
import type { RegisterData } from "../../dto/AuthenticationDTOs/registerRequest.ts";

import { createUser, findUserByEmail, findUserById } from "./repository.ts";


export const SESSION_HOURS = 12;
export const REMEMBER_ME_DAYS = 30;


// Shape sent to the frontend (never includes the password hash)
export function toPublicUser(row: any) {
    return {
        id: row.id,
        email: row.email,
        firstName: row.first_name,
        lastName: row.last_name,
        onboardingCompleted: row.onboarding_completed
    };
}


// Register User
export async function registerUser(data: RegisterData) {

    const passwordHash = await argon2.hash(data.password);

    const user = await createUser(data, passwordHash);

    return user ? toPublicUser(user) : undefined;
}


// Login User
export async function loginUser(data: LoginData) {

    const user = await findUserByEmail(data.email);

    if (!user) {
        return null;
    }

    const isValid = await argon2.verify(
        user.password_hash,
        data.password
    );

    if (!isValid) {
        return null;
    }

    const token = jwt.sign(
        { userId: user.id },
        process.env.JWT_SECRET!,
        {
            expiresIn: data.rememberMe ? `${REMEMBER_ME_DAYS}d` : `${SESSION_HOURS}h`,
            algorithm: "HS256"
        }
    );

    return {
        token,
        user: toPublicUser(user)
    };
}


// Get Current User
export async function getCurrentUser(userId: number) {

    const user = await findUserById(userId);

    return user ? toPublicUser(user) : undefined;
}
