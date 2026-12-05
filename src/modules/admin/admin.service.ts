import { Admin } from "./admin.modal.js";
import { AppError } from "../../utils/AppError.js";
import { signAccess, signRefresh, verifyRefresh } from "../../utils/jwt.js";

const issue = (id: string) => {
  const payload = { id, role: "admin" as const };
  return {
    accessToken: signAccess(payload),
    refreshToken: signRefresh(payload),
  };
};

export const login = async (data: { contact: string; password: string }) => {
  const admin = await Admin.findOne({ contact: data.contact }).select(
    "+password"
  );
  // plain-text compare for now; swap for bcrypt.compare later
  if (!admin || admin.password !== data.password)
    throw new AppError(401, "Invalid contact or password");
  return { admin: admin.toJSON(), ...issue(admin._id.toString()) };
};

export const refresh = async (token: string) => {
  let payload;
  try {
    payload = verifyRefresh(token);
  } catch {
    throw new AppError(401, "Invalid refresh token");
  }
  const admin = await Admin.findById(payload.id);
  if (!admin) throw new AppError(401, "Admin not found");
  return { accessToken: issue(admin._id.toString()).accessToken };
};

export const getMe = async (id: string) => {
  const admin = await Admin.findById(id);
  if (!admin) throw new AppError(404, "Admin not found");
  return admin.toJSON();
};
