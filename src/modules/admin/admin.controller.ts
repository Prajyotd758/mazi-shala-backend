import type { Request, Response } from "express";
import * as admin from "./admin.service.js";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";

const COOKIE = "adminRefreshToken";
const PATH = "/api/admin/auth";

const cookieOpts = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: PATH,
};

export const login = async (req: Request, res: Response) => {
  const { admin: a, accessToken, refreshToken } = await admin.login(req.body);
  res.cookie(COOKIE, refreshToken, cookieOpts).json({ admin: a, accessToken });
};

export const refresh = async (req: Request, res: Response) => {
  const token = req.cookies?.[COOKIE];
  if (!token) throw new AppError(401, "No refresh token");
  res.json(await admin.refresh(token));
};

export const logout = (_req: Request, res: Response) => {
  res.clearCookie(COOKIE, { path: PATH }).json({ ok: true });
};

export const me = async (_req: Request, res: Response) => {
  res.json({ admin: await admin.getMe(res.locals.adminId) });
};
