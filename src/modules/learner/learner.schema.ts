import { z } from "zod";
import { registerSchema } from "../auth/auth.schema.js";

export const createLearnerSchema = registerSchema;
export const updateLearnerSchema = registerSchema
  .partial()
  .extend({ password: z.string().min(8).optional().or(z.literal("")) });
export const enrollSchema = z.object({ courseId: z.string().min(1) });
