import type { Request, Response, NextFunction } from "express";
import { verifyAccess } from "../utils/jwt.js"; // use your actual access-verify export
import { Admin } from "../modules/admin/admin.modal.js";
import { AppError } from "../utils/AppError.js";

export const authenticateAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) throw new AppError(401, "Unauthorized");
  let payload;
  try {
    payload = verifyAccess(header.slice(7));
  } catch {
    throw new AppError(401, "Unauthorized");
  }
  // must exist in admins collection; a user token id will never match
  if (!(await Admin.exists({ _id: payload.id })))
    throw new AppError(401, "Unauthorized");
  res.locals.adminId = payload.id;
  next();
};
