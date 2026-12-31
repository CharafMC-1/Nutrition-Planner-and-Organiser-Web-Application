import type { Request, Response, NextFunction } from "express";
import { LoginRequest } from "../../dto/AuthenticationDTOs/loginRequest.ts";
import { RegisterRequest } from "../../dto/AuthenticationDTOs/registerRequest.ts";
import { createLimiter } from "../../middlewares/rateLimit.ts";
import { registerUser, loginUser, getCurrentUser, SESSION_HOURS, REMEMBER_ME_DAYS } from "./service.ts";


const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
};

const DAY_MS = 24 * 60 * 60 * 1000;

// After 5 wrong passwords for the same email from the same address, wait 15 minutes
const failedLogins = createLimiter(5, 15 * 60 * 1000);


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

        // Registration does not log the user in: they sign in next.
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

        const attemptKey = `${req.ip}|${data.email}`;

        if (failedLogins.isBlocked(attemptKey)) {
            res.setHeader("Retry-After", failedLogins.retryAfterSeconds(attemptKey));
            return res.status(429).json({
                message: "Too many failed attempts. Please try again later."
            });
        }

        const result = await loginUser(data);

        if (!result) {
            failedLogins.hit(attemptKey);
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        failedLogins.reset(attemptKey);

        // "Remember me" keeps the cookie for 30 days; otherwise it lasts 12 hours (same as the token).
        res.cookie("session", result.token, {
            ...cookieOptions,
            ...(data.rememberMe ? { maxAge: REMEMBER_ME_DAYS * DAY_MS } : { maxAge: SESSION_HOURS * 60 * 60 * 1000 })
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
