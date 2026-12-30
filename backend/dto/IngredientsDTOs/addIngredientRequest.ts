import { z } from "zod";


export const AddIngredientRequest = z.object({

    ingredient_name: z.string().trim().min(1).max(100),

    category_id: z.number().int().positive().max(2147483647),

    calories_per_100g: z.number().nonnegative().max(99999999.99).multipleOf(0.01).default(0),

    protein_per_100g: z.number().nonnegative().max(99999999.99).multipleOf(0.01).default(0),

    carbohydrates_per_100g: z.number().nonnegative().max(99999999.99).multipleOf(0.01).default(0),

    fat_per_100g: z.number().nonnegative().max(99999999.99).multipleOf(0.01).default(0),

    fiber_per_100g: z.number().nonnegative().max(99999999.99).multipleOf(0.01).default(0)

});


export type AddIngredientData = z.infer<typeof AddIngredientRequest>;