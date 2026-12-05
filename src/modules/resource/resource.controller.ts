import type { Request, Response } from "express";
import { AppError } from "../../utils/AppError.js";
import * as resource from "./resource.service.js";

export const upload = async (req: Request, res: Response) => {
  if (!req.file) throw new AppError(400, "No file");
  res.json(await resource.uploadResource(req.file));
};
