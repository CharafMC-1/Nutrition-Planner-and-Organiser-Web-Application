import { z } from "zod";


export const CreateProfileRequest = z.object({

    first_name: z.string().trim().min(1).max(100),

    last_name: z.string().trim().min(1).max(100),

    gender: z.enum(["female", "male"]),

    weight_kg: z.number().positive().max(999.99).multipleOf(0.01),

    height_cm: z.number().positive().max(999.99).multipleOf(0.01),

    birthday: z.iso.date(), // date format is yyyy-mm-dd ex: 2004-06-15

    goal_weight_kg: z.number().positive().max(999.99).multipleOf(0.01)

});


export type CreateProfileData = z.infer<typeof CreateProfileRequest>;