import type { z } from "zod";
import { User } from "../users/user.model.js";
import { AppError } from "../../utils/AppError.js";
import type { updateMeSchema } from "./user.schema.js";

export const updateMe = async (
  id: string,
  data: z.infer<typeof updateMeSchema>
) => {
  if (data.email) {
    data.email = data.email.toLowerCase();
    const taken = await User.exists({ email: data.email, _id: { $ne: id } });
    if (taken) throw new AppError(409, "Email already registered");
  }
  const user = await User.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });
  if (!user) throw new AppError(404, "User not found");
  return user.toJSON();
};
