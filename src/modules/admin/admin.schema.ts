import { z } from "zod";

export const adminLoginSchema = z.object({
  contact: z.string().min(1, "Contact is required"),
  password: z.string().min(1, "Password is required"),
});
