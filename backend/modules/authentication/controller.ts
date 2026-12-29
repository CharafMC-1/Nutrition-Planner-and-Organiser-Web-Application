import type { Request, Response, NextFunction } from "express";
import { LoginRequest } from "../../dto/AuthenticationDTOs/loginRequest.ts";
import { RegisterRequest } from "../../dto/AuthenticationDTOs/registerRequest.ts";
import { registerUser, loginUser, getCurrentUser } from "./service.ts";


const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
};


// Register
export async function register(req: Request, res: Response, next: NextFunction) {
    try {
        const data = RegisterRequest.parse(req.body);

        const user = await registerUser(data);

        if (!user) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        res.status(201).json({
            user: user
        });

    } catch (error) {
        next(error);
    }
}


// Login
export async function login(req: Request, res: Response, next: NextFunction) {
    try {
        const data = LoginRequest.parse(req.body);

        const result = await loginUser(data);

        if (!result) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        res.cookie("session", result.token, {
            ...cookieOptions,
            maxAge: 15 * 60 * 1000
        });

        res.status(200).json({
            user: result.user
        });

    } catch (error) {
        next(error);
    }
}


// Get Current User
export async function me(req: Request, res: Response, next: NextFunction) {
    try {
        const user = await getCurrentUser(req.userId!);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            user: user
        });

    } catch (error) {
        next(error);
    }
}


// Logout
export function logout(req: Request, res: Response) {
    res.clearCookie("session", cookieOptions);

    res.status(200).json({
        message: "Logged out successfully"
    });
}