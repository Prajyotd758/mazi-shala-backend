import { Types, isValidObjectId } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import { Course } from "../courses/course.model.js";
import { Progress } from "../progress/progress.model.js";
import { Enrollment } from "./enrollment.model.js";

export async function isEnrolled(userId: string, courseId: string) {
  return !!(await Enrollment.exists({ userId, courseId, status: "active" }));
}

// Single entry point for creating a purchase.
// Call this from the payment webhook once payments are built.
export async function createEnrollment(input: {
  userId: string;
  courseId: string;
  amountPaid: number;
  paymentId?: string;
}) {
  try {
    return await Enrollment.create({
      userId: new Types.ObjectId(input.userId),
      courseId: new Types.ObjectId(input.courseId),
      amountPaid: input.amountPaid,
      paymentId: input.paymentId,
    });
  } catch (err: any) {
    if (err?.code === 11000) return null; // already enrolled
    throw err;
  }
}

// Free courses enroll directly. Paid courses need the payment flow,
// or ALLOW_DEV_ENROLL=true for testing.
export async function enroll(userId: string, courseId: unknown) {
  if (!isValidObjectId(courseId)) throw new AppError(400, "Invalid courseId");
  const id = String(courseId);

  const course = await Course.findOne({ _id: id, isPublished: true }).lean();
  if (!course) throw new AppError(404, "Course not found");

  const devEnroll = process.env.ALLOW_DEV_ENROLL === "true";

  if (course.price > 0 && !devEnroll) throw new AppError(402, "Payment required");

  const enrollment = await createEnrollment({
    userId,
    courseId: id,
    amountPaid: devEnroll ? 0 : course.price,
  });
  if (!enrollment) throw new AppError(409, "Already enrolled");
  return enrollment;
}

export async function getMyCourses(userId: string) {
  const enrollments = await Enrollment.find({ userId, status: "active" })
    .sort({ purchasedAt: -1 })
    .lean();

  const courseIds = enrollments.map((e) => e.courseId);
  const courses = await Course.find({ _id: { $in: courseIds } })
    .select("title thumbnail videos._id")
    .lean();
  const courseMap = new Map(courses.map((c) => [String(c._id), c]));

  const progress = await Progress.find({ userId, courseId: { $in: courseIds } }).lean();
  const progressMap = new Map(progress.map((p) => [String(p.courseId), p]));

  return enrollments.map((e) => {
    const c = courseMap.get(String(e.courseId));
    const p = progressMap.get(String(e.courseId));
    return {
      enrollmentId: e._id,
      courseId: e.courseId,
      purchasedAt: e.purchasedAt,
      title: c?.title ?? null,
      thumbnail: c?.thumbnail ?? null,
      totalVideos: c?.videos.length ?? 0,
      lastVideoId: p?.lastVideoId ?? null,
      completedCount: p?.completedCount ?? 0,
    };
  });
}
