import type { Request, Response, NextFunction } from "express";
import { Enrollment } from "../modules/enrollment/enrollment.model.js";
import { AppError } from "../utils/AppError.js";

export async function requireEnrollment(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  const userId = (req.user as any)?.id; // adjust: id / sub / userId

  const ok = await Enrollment.exists({
    courseId: req.params.id,
    userId,
  });
  if (!ok) throw new AppError(403, "Not enrolled");
  next();
}
