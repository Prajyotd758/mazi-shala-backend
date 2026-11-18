import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import { User } from "../users/user.model.js";
import { AppError } from "../../utils/AppError.js";
import { signAccess, signRefresh, verifyRefresh } from "../../utils/jwt.js";

type U = { _id: Types.ObjectId; name: string; email: string; role: "student" | "admin" };

const publicUser = (u: U) => ({ id: u._id.toString(), name: u.name, email: u.email, role: u.role });

const issueTokens = (u: U) => {
  const payload = { id: u._id.toString(), role: u.role };
  return { accessToken: signAccess(payload), refreshToken: signRefresh(payload) };
};

export const register = async (data: { name: string; email: string; password: string }) => {
  if (await User.exists({ email: data.email.toLowerCase() }))
    throw new AppError(409, "Email already registered");

  const password = await bcrypt.hash(data.password, 12);
  const user = await User.create({ name: data.name, email: data.email, password });
  return { user: publicUser(user), ...issueTokens(user) };
};

export const login = async (data: { email: string; password: string }) => {
  const user = await User.findOne({ email: data.email.toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(data.password, user.password)))
    throw new AppError(401, "Invalid email or password");

  return { user: publicUser(user), ...issueTokens(user) };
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
  return { accessToken: signAccess({ id: user._id.toString(), role: user.role }) };
};

export const getMe = async (id: string) => {
  const user = await User.findById(id);
  if (!user) throw new AppError(404, "User not found");
  return publicUser(user);
};