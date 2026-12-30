import { z } from "zod";


export const IngredientIdRequest = z.object({

    id: z.coerce.number().int().positive().max(2147483647)

});


export type IngredientIdData = z.infer<typeof IngredientIdRequest>;