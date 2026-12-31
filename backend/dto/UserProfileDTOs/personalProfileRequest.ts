import { z } from "zod";


// Empty string = "clear this optional field"
const optionalText = (max: number) => z.string().trim().max(max);

export const UpdatePersonalRequest = z.object({

    firstName: z.string().trim().min(1).max(100),

    lastName: z.string().trim().min(1).max(100),

    email: z.string().trim().toLowerCase().email().max(255),

    displayName: optionalText(50),

    // International format, e.g. +961 71 234 567
    phone: z.string().trim().max(30)
        .refine((v) => v === "" || /^\+[1-9]\d{7,14}$/.test(v.replace(/[\s().-]/g, "")), "Invalid phone number"),

    dateOfBirth: z.iso.date(),

    // Stored in UserProfile.gender, which only knows these two values
    sex: z.enum(["female", "male"]),

    country: z.string().trim().length(2).toUpperCase().or(z.literal("")),

    language: z.string().trim().min(2).max(10),

    units: z.enum(["metric", "imperial"]),

    timeZone: optionalText(64),

    bio: optionalText(300)

}).partial().refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided" }
);


export type UpdatePersonalData = z.infer<typeof UpdatePersonalRequest>;
