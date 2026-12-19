import { User } from "../users/user.model.js";
import bcrypt from "bcryptjs";
import { isValidObjectId } from "mongoose";
import type { z } from "zod";
import { Progress } from "../progress/progress.model.js"; // adjust path
import { Course } from "../courses/course.model.js";
import { Enrollment } from "../enrollment/enrollment.model.js";
import { AppError } from "../../utils/AppError.js";
import type {
  createLearnerSchema,
  updateLearnerSchema,
} from "./learner.schema.js";

export const listLearners = () =>
  User.aggregate([
    { $sort: { createdAt: -1 } },
    {
      $lookup: {
        from: "enrollments",
        let: { uid: "$_id" },
        pipeline: [
          {
            $match: { $expr: { $eq: ["$userId", "$$uid"] }, status: "active" },
          },
          { $count: "n" },
        ],
        as: "enr",
      },
    },
    {
      $project: {
        name: 1,
        surname: 1,
        contact: 1,
        email: 1,
        state: 1,
        district: 1,
        taluka: 1,
        city: 1,
        profession: 1,
        createdAt: 1,
        courseCount: { $ifNull: [{ $first: "$enr.n" }, 0] },
      },
    },
  ]);

const checkId = (id: string) => {
  if (!isValidObjectId(id)) throw new AppError(400, "Invalid id");
};

async function assertUnique(
  data: { contact?: string; email?: string },
  selfId?: string
) {
  const not = selfId ? { _id: { $ne: selfId } } : {};
  if (data.contact && (await User.exists({ contact: data.contact, ...not })))
    throw new AppError(409, "Mobile number already registered");
  if (data.email && (await User.exists({ email: data.email, ...not })))
    throw new AppError(409, "Email already registered");
}

export async function createLearner(data: z.infer<typeof createLearnerSchema>) {
  const email = data.email?.toLowerCase();
  await assertUnique({ contact: data.contact, email });
  await assertUnique({ contact: data.contact, email });
  const password = await bcrypt.hash(data.password, 12);
  const user = await User.create({ ...data, email, password });
  return user.toJSON();
}

export async function updateLearner(
  id: string,
  data: z.infer<typeof updateLearnerSchema>
) {
  checkId(id);
  const { password, ...rest } = data;
  if (rest.email) rest.email = rest.email.toLowerCase();
  await assertUnique(rest, id);
  const patch: Record<string, unknown> = { ...rest };
  if (password) patch.password = await bcrypt.hash(password, 12);
  const user = await User.findByIdAndUpdate(id, patch, { new: true });
  if (!user) throw new AppError(404, "Learner not found");
  return user.toJSON();
}

export async function getLearner(id: string) {
  checkId(id);
  const user = await User.findById(id).lean();
  if (!user) throw new AppError(404, "Learner not found");
  const enrollments = await Enrollment.find({ userId: id })
    .sort({ purchasedAt: -1 })
    .populate("courseId", "title")
    .lean();
  return {
    user,
    enrollments: enrollments.map((e: any) => ({
      courseId: e.courseId?._id ?? e.courseId,
      title: e.courseId?.title ?? "Deleted course",
      status: e.status,
      purchasedAt: e.purchasedAt,
    })),
  };
}

export async function enroll(id: string, courseId: string) {
  checkId(id);
  checkId(courseId);
  if (!(await User.exists({ _id: id })))
    throw new AppError(404, "Learner not found");
  if (!(await Course.exists({ _id: courseId })))
    throw new AppError(404, "Course not found");

  const existing = await Enrollment.findOne({ userId: id, courseId });
  if (existing?.status === "active")
    throw new AppError(409, "Already enrolled");
  if (existing) {
    existing.status = "active";
    await existing.save();
    return;
  }
  await Enrollment.create({ userId: id, courseId, amountPaid: 0 });
}

export async function unenroll(id: string, courseId: string) {
  checkId(id);
  checkId(courseId);
  const r = await Enrollment.deleteOne({ userId: id, courseId });
  if (!r.deletedCount) throw new AppError(404, "Enrollment not found");
  // progress is intentionally kept
}


export async function deleteLearner(id: string) {
  checkId(id);
  const user = await User.findById(id);
  if (!user) throw new AppError(404, "Learner not found");
  if (user.role === "admin") throw new AppError(403, "Cannot delete an admin");

  await Promise.all([
    Progress.deleteMany({ userId: id }),
    Enrollment.deleteMany({ userId: id }),
  ]);
  await user.deleteOne();
}
