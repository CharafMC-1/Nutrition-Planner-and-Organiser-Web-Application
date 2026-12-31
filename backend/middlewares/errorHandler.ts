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

    // Body-parser problems: malformed JSON, or a body over the size limit
    const type = (error as { type?: string })?.type;

    if (type === "entity.parse.failed") {
        return res.status(400).json({ message: "Request body is not valid JSON" });
    }

    if (type === "entity.too.large") {
        return res.status(413).json({ message: "Request body is too large" });
    }

    // Unexpected Server Errors
    console.error(error);

    return res.status(500).json({
        message: "Internal server error"
    });
}