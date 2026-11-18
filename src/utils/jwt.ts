import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export type JwtPayload = { id: string; role: "student" | "admin" };

export const signAccess = (p: JwtPayload) =>
  jwt.sign(p, env.JWT_ACCESS_SECRET, { expiresIn: "15m" });
export const signRefresh = (p: JwtPayload) =>
  jwt.sign(p, env.JWT_REFRESH_SECRET, { expiresIn: "7d" });
export const verifyAccess = (t: string) =>
  jwt.verify(t, env.JWT_ACCESS_SECRET) as JwtPayload;
export const verifyRefresh = (t: string) =>
  jwt.verify(t, env.JWT_REFRESH_SECRET) as JwtPayload;