import type { RequestHandler } from "express";
import type { JwtPayload } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";

export const authorize =
  (...roles: JwtPayload["role"][]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role))
      throw new AppError(403, "Forbidden");
    next();
  };
