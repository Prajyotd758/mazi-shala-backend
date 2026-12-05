import type { Request, Response } from "express";
import * as service from "./video.service.js";

export async function uploadInit(req: Request, res: Response) {
  const title = String(req.body.title || "Untitled").slice(0, 150);
  res.json(await service.createUpload(title));
}
