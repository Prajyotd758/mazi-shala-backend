import type { Request, Response } from "express";
import * as learner from "./learner.service.js";

export const list = async (_req: Request, res: Response) => {
  res.json(await learner.listLearners());
};

const p = (req: Request, k: string) => String(req.params[k]);

export const getOne = async (req: Request, res: Response) => {
  res.json(await learner.getLearner(p(req, "id")));
};
export const create = async (req: Request, res: Response) => {
  res.status(201).json(await learner.createLearner(req.body));
};
export const update = async (req: Request, res: Response) => {
  res.json(await learner.updateLearner(p(req, "id"), req.body));
};
export const enroll = async (req: Request, res: Response) => {
  await learner.enroll(p(req, "id"), req.body.courseId);
  res.status(201).json({ ok: true });
};
export const unenroll = async (req: Request, res: Response) => {
  await learner.unenroll(p(req, "id"), p(req, "courseId"));
  res.json({ ok: true });
};

export const remove = async (req: Request, res: Response) => {
  await learner.deleteLearner(p(req, "id"));
  res.json({ ok: true });
};
