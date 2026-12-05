import { z } from "zod";

export const updateMeSchema = z.object({
  name: z.string().min(1).optional(),
  surname: z.string().min(1).optional(),
  email: z.string().email().optional(),
  state: z.string().min(1).optional(),
  district: z.string().min(1).optional(),
  taluka: z.string().min(1).optional(),
  city: z.string().min(1).optional(),
  profession: z.enum(["student", "teacher", "clerk"]).optional(),
});
