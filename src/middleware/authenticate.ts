import type { RequestHandler } from "express";
import { verifyAccess } from "../utils/jwt.js";
import { AppError } from "../utils/AppError.js";

export const authenticate: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw new AppError(401, "Unauthorized");
  try {
    req.user = verifyAccess(header.slice(7));
  } catch {
    throw new AppError(401, "Invalid or expired token");
  }
  next();
};
