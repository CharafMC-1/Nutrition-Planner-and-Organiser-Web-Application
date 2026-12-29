import { z } from "zod";

import { CreateProfileRequest } from "./createProfileRequest.ts";

// Charaf note: .partial() uses the create request profile rules but making the fields as optional while .refine()
// lets you customize the validation, in this case we make at least 1 input must be provided
export const UpdateProfileRequest = CreateProfileRequest.partial().refine(
  (data) => Object.keys(data).length > 0,
  {
    message: "At least one field must be provided",
  },
);

export type UpdateProfileData = z.infer<typeof UpdateProfileRequest>;
