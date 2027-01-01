import { z } from "zod";


const NutritionResponse = z.strictObject({

    dish_name: z.string().min(1).max(100),

    portion_g: z.number().positive().max(10000),

    calories: z.number().nonnegative().max(100000),

    protein: z.number().nonnegative().max(10000),

    carbohydrates: z.number().nonnegative().max(10000),

    fat: z.number().nonnegative().max(10000),

    fiber: z.number().nonnegative().max(10000)

});


export const AnalyzeMealResponse = z.strictObject({

    is_food: z.boolean(),

    nutrition: NutritionResponse.nullable()

});


export type AnalyzeMealResult = z.infer<typeof AnalyzeMealResponse>;