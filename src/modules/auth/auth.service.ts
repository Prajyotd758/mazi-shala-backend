import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import { User } from "../users/user.model.js";
import { AppError } from "../../utils/AppError.js";
import { signAccess, signRefresh, verifyRefresh } from "../../utils/jwt.js";
import type { z } from "zod";
import type { registerSchema } from "./auth.schema.js";

type U = { _id: Types.ObjectId; role: "student" | "admin" };

const issueTokens = (u: U) => {
  const payload = { id: u._id.toString(), role: u.role };
  return {
    accessToken: signAccess(payload),
    refreshToken: signRefresh(payload),
  };
};

export const register = async (data: z.infer<typeof registerSchema>) => {
  const email = data.email.toLowerCase();
  if (await User.exists({ contact: data.contact }))
    throw new AppError(409, "Mobile number already registered");
  if (await User.exists({ email }))
    throw new AppError(409, "Email already registered");

  const password = await bcrypt.hash(data.password, 12);
  const user = await User.create({ ...data, email, password });
  return { user: user.toJSON(), ...issueTokens(user) };
};

export const login = async (data: { contact: string; password: string }) => {
  const user = await User.findOne({ contact: data.contact }).select(
    "+password"
  );
  if (!user || !(await bcrypt.compare(data.password, user.password)))
    throw new AppError(401, "Invalid mobile number or password");

  return { user: user.toJSON(), ...issueTokens(user) };
};

export const refresh = async (token: string) => {
  let payload;
  try {
    payload = verifyRefresh(token);
  } catch {
    throw new AppError(401, "Invalid refresh token");
  }
  const user = await User.findById(payload.id);
  if (!user) throw new AppError(401, "User not found");
  return {
    accessToken: signAccess({ id: user._id.toString(), role: user.role }),
  };
};

export const getMe = async (id: string) => {
  const user = await User.findById(id);
  if (!user) throw new AppError(404, "User not found");
  return user.toJSON();
};
