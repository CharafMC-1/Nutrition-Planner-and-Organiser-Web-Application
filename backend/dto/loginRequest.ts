import { z } from "zod";


export const LoginRequest = z.object({

    email: z.string()
        .trim()
        .toLowerCase()
        .email()
        .max(255),

    password: z.string()
        .min(1)
        .max(128)

});


export type LoginData = z.infer<typeof LoginRequest>;