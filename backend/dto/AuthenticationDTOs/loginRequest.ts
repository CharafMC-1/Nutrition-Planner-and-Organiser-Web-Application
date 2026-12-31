import { z } from "zod";


export const LoginRequest = z.object({

    email: z.string()
        .trim()
        .toLowerCase()
        .email()
        .max(255),

    password: z.string()
        .min(1)
        .max(128),

    // "Remember me": keeps the session for 30 days instead of 12 hours
    rememberMe: z.boolean().optional().default(false)

});


export type LoginData = z.infer<typeof LoginRequest>;
