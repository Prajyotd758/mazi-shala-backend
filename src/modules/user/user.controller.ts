import type { Request, Response } from "express";
import * as users from "./user.service.js";

export const updateMe = async (req: Request, res: Response) => {
  res.json({ user: await users.updateMe(req.user!.id, req.body) });
};
