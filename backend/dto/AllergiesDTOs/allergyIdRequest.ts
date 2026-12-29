import { z } from "zod";

export const AllergyIdRequest = z.object({
  id: z.coerce.number().int().positive().max(2147483647), //Charaf Note: z.coerce.number() converts "3" into 3 before validating it.
});

export type AllergyIdData = z.infer<typeof AllergyIdRequest>;
