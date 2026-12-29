import { z } from "zod";


export const DiseaseIdRequest = z.object({

    id: z.coerce.number().int().positive().max(2147483647)

});


export type DiseaseIdData = z.infer<typeof DiseaseIdRequest>;