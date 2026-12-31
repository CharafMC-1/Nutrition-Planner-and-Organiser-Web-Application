import { z } from "zod";


export const RegisterRequest = z.object({

    firstName: z.string()
        .trim()
        .min(1)
        .max(100),

    lastName: z.string()
        .trim()
        .min(1)
        .max(100),

    email: z.string()
        .trim()
        .toLowerCase()
        .email()
        .max(255),

    password: z.string()
        .min(8)
        .max(128),

    // Both must be explicitly accepted to create an account
    acceptedTerms: z.literal(true),

    healthDataConsent: z.literal(true)

});


export type RegisterData = z.infer<typeof RegisterRequest>;
