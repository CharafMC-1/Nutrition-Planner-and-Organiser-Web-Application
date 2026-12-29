import { z } from "zod";


export const RegisterRequest = z.object({

    email: z.string()
        .trim()
        .toLowerCase()
        .email()
        .max(255),

    password: z.string()
        .min(8)
        .max(128)

});


export type RegisterData = z.infer<typeof RegisterRequest>;