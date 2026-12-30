import type { Request, Response, NextFunction } from "express";

import { ZodError } from "zod";


export function errorHandler(
    error: unknown,
    req: Request,
    res: Response,
    next: NextFunction
) {

    if (res.headersSent) {
        return next(error);
    }

    // Zod Validation Errors
    if (error instanceof ZodError) {
        return res.status(400).json({
            message: "Invalid request data",
            errors: error.issues
        });
    }

    // Unexpected Server Errors
    console.error(error);

    return res.status(500).json({
        message: "Internal server error"
    });
}