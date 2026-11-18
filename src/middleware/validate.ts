import type { RequestHandler } from "express";
import type { z } from "zod";
import { AppError } from "../utils/AppError.js";

export const validate =
  (schema: z.ZodType): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success)
      throw new AppError(400, result.error.issues[0].message);
    req.body = result.data;
    next();
  };
