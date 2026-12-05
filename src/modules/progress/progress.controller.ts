import type { Request, Response } from "express";
import * as progress from "./progress.service.js";

export const get = async (req: Request, res: Response) => {
  res.json(await progress.getProgress(req.user!.id, String(req.params.courseId)));
};

export const save = async (req: Request, res: Response) => {
  await progress.savePosition(req.user!.id, String(req.params.courseId), req.body);
  res.json({ ok: true });
};

export const complete = async (req: Request, res: Response) => {
  await progress.setCompleted(
    req.user!.id,
    String(req.params.courseId),
    String(req.params.videoId),
    req.body?.completed
  );
  res.json({ ok: true });
};

export const importLocal = async (req: Request, res: Response) => {
  res.json(await progress.importProgress(req.user!.id, req.body?.items));
};
