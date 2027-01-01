import { z } from "zod";


export const AnalyzeMealRequest = z.strictObject({

    portion_g: z.coerce.number()
        .positive()
        .max(10000)
        .optional(),

    additional_info: z.string()
        .trim()
        .max(500)
        .optional()

});


export type AnalyzeMealData = z.infer<typeof AnalyzeMealRequest>;