import type { Request, Response } from "express";
import * as auth from "./auth.service.js";
import { env } from "../../config/env.js";
import { AppError } from "../../utils/AppError.js";

const cookieOpts = {
  httpOnly: true,
  secure: env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/api/auth",
};

export const register = async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await auth.register(req.body);
  res
    .cookie("refreshToken", refreshToken, cookieOpts)
    .status(201)
    .json({ user, accessToken });
};

export const login = async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await auth.login(req.body);
  res
    .cookie("refreshToken", refreshToken, cookieOpts)
    .json({ user, accessToken });
};

export const refresh = async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken;
  if (!token) throw new AppError(401, "No refresh token");
  res.json(await auth.refresh(token));
};

export const logout = (_req: Request, res: Response) => {
  res.clearCookie("refreshToken", { path: "/api/auth" }).json({ ok: true });
};

export const me = async (req: Request, res: Response) => {
  res.json({ user: await auth.getMe(req.user!.id) });
};
