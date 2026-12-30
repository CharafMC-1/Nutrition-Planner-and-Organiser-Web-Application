import { z } from "zod";


export const AddDiseasesRequest = z.object({

    disease_ids: z.array(
        z.number().int().positive().max(2147483647)
    ).min(1)

});


export type AddDiseasesData = z.infer<typeof AddDiseasesRequest>;