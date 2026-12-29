import { z } from "zod";


export const AddAllergiesRequest = z.object({

    allergy_ids: z.array(
        z.number().int().positive().max(2147483647)
    ).min(1)

});


export type AddAllergiesData = z.infer<typeof AddAllergiesRequest>;