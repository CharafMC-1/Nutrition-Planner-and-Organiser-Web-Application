import argon2 from "argon2";
import jwt from "jsonwebtoken";

import type { LoginData } from "../../dto/AuthenticationDTOs/loginRequest.ts";
import type { RegisterData } from "../../dto/AuthenticationDTOs/registerRequest.ts";

import { createUser, findUserByEmail, findUserById } from "./repository.ts";


// Register User
export async function registerUser(data: RegisterData) {

    const passwordHash = await argon2.hash(data.password);

    const user = await createUser(data.email, passwordHash);

    return user;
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
            expiresIn: "15m",
            algorithm: "HS256"
        }
    );

    return {
        token,
        user: {
            id: user.id,
            email: user.email
        }
    };
}


// Get Current User
export async function getCurrentUser(userId: number) {

    const user = await findUserById(userId);

    return user;
}