import type { Request, Response, NextFunction } from "express";

// Small in-memory limiter (one server process). Counts attempts per key inside a time window.
interface Entry { count: number; resetAt: number }

export function createLimiter(max: number, windowMs: number) {
    const entries = new Map<string, Entry>();

    function current(key: string): Entry | undefined {
        const entry = entries.get(key);
        if (entry && entry.resetAt <= Date.now()) {
            entries.delete(key);
            return undefined;
        }
        return entry;
    }

    return {
        isBlocked: (key: string) => (current(key)?.count ?? 0) >= max,
        hit(key: string) {
            const entry = current(key) ?? { count: 0, resetAt: Date.now() + windowMs };
            entry.count += 1;
            entries.set(key, entry);
        },
        reset: (key: string) => void entries.delete(key),
        retryAfterSeconds: (key: string) =>
            Math.max(1, Math.ceil(((current(key)?.resetAt ?? Date.now()) - Date.now()) / 1000)),
    };
}

// Express middleware: every request counts, so use it where each request is a real attempt.
export function rateLimit(max: number, windowMs: number, message: string) {
    const limiter = createLimiter(max, windowMs);
    return (req: Request, res: Response, next: NextFunction) => {
        const key = req.ip ?? "unknown";
        if (limiter.isBlocked(key)) {
            res.setHeader("Retry-After", limiter.retryAfterSeconds(key));
            return res.status(429).json({ message });
        }
        limiter.hit(key);
        next();
    };
}
