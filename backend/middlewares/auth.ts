import jwt from "jsonwebtoken";
import type { Request, Response, NextFunction } from "express";


declare global {
    namespace Express {
        interface Request {
            userId?: number;
        }
    }
}


export function authenticate(req: Request, res: Response, next: NextFunction) {

    const token = req.cookies?.session;

    if (!token) {
        return res.status(401).json({
            message: "Please log in"
        });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET!, {
            algorithms: ["HS256"]
        });

        if (
            typeof payload === "string" ||
            typeof payload.userId !== "number" ||
            !Number.isSafeInteger(payload.userId) ||
            payload.userId <= 0
        ) {
            return res.status(401).json({
                message: "Invalid token"
            });
        }

        req.userId = payload.userId;

    } catch {
        return res.status(401).json({
            message: "Invalid or expired session"
        });
    }

    next();
}