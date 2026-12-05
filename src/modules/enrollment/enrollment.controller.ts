import type { Request, Response } from "express";
import * as enrollment from "./enrollment.service.js";

export const enroll = async (req: Request, res: Response) => {
  res.status(201).json(await enrollment.enroll(req.user!.id, req.body?.courseId));
};

export const myCourses = async (req: Request, res: Response) => {
  res.json(await enrollment.getMyCourses(req.user!.id));
};

export const status = async (req: Request, res: Response) => {
  const enrolled = await enrollment.isEnrolled(req.user!.id, String(req.params.courseId));
  res.json({ enrolled });
};

