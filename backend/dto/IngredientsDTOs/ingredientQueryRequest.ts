import { z } from "zod";


export const IngredientQueryRequest = z.object({

    search: z.string().trim().min(1).max(100).optional(),

    category_id: z.coerce.number().int().positive().max(2147483647).optional()

});


export type IngredientQueryData = z.infer<typeof IngredientQueryRequest>;