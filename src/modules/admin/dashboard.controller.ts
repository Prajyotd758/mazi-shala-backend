import type { Request, Response } from "express";
import { User } from "../users/user.model.js";
import { Course } from "../courses/course.model.js";
import { Enrollment } from "../enrollment/enrollment.model.js";

export const dashboard = async (_req: Request, res: Response) => {
  const active = { status: "active" } as const;

  const [learners, courses, enrollments, revenue, recent] = await Promise.all([
    User.countDocuments(),
    Course.countDocuments(),
    Enrollment.countDocuments(active),
    Enrollment.aggregate([
      { $match: active },
      { $group: { _id: null, total: { $sum: "$amountPaid" } } },
    ]),
    Enrollment.find(active)
      .sort({ purchasedAt: -1 })
      .limit(5)
      .populate("userId", "name surname")
      .populate("courseId", "title")
      .lean(),
  ]);

  res.json({
    learners,
    courses,
    enrollments,
    revenue: revenue[0]?.total ?? 0,
    recent: recent.map((e: any) => ({
      _id: e._id,
      learner: e.userId
        ? `${e.userId.name} ${e.userId.surname}`
        : "Deleted user",
      course: e.courseId?.title ?? "Deleted course",
      date: e.purchasedAt,
    })),
  });
};
