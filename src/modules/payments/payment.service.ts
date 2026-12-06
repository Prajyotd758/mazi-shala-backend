import crypto from "node:crypto";
import Razorpay from "razorpay";
import { isValidObjectId } from "mongoose";
import { AppError } from "../../utils/AppError.js";
import { Course } from "../courses/course.model.js";
import { createEnrollment, isEnrolled } from "../enrollment/enrollment.service.js";
import { Payment, type IPayment } from "./payment.modal.js";

const keyId = process.env.RAZORPAY_KEY_ID!;
const keySecret = process.env.RAZORPAY_KEY_SECRET!;
const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET!;

const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

const hmac = (secret: string, data: string | Buffer) =>
  crypto.createHmac("sha256", secret).update(data).digest("hex");

export async function createOrder(userId: string, courseId: string) {
  if (!isValidObjectId(courseId)) throw new AppError(400, "Invalid courseId");

  const course = await Course.findOne({ _id: courseId, isPublished: true }).lean();
  if (!course) throw new AppError(404, "Course not found");
  if (course.price <= 0) throw new AppError(400, "This course is free");
  if (await isEnrolled(userId, courseId))
    throw new AppError(409, "Already enrolled");

  const amount = Math.round(course.price * 100);
  const order = await razorpay.orders.create({
    amount,
    currency: "INR",
    receipt: `c_${courseId.slice(-8)}_${Date.now()}`,
    notes: { userId, courseId },
  });

  await Payment.create({
    userId,
    courseId,
    orderId: order.id,
    amount,
    currency: "INR",
  });

  return { orderId: order.id, amount, currency: "INR", keyId };
}

// Idempotent: used by both /verify and the webhook.
async function fulfill(payment: IPayment & { _id: unknown }, paymentId: string) {
  await Payment.updateOne(
    { _id: payment._id, status: { $ne: "paid" } },
    { status: "paid", paymentId }
  );
  await createEnrollment({
    userId: String(payment.userId),
    courseId: String(payment.courseId),
    amountPaid: payment.amount / 100,
    paymentId,
  }); // returns null if already enrolled, which is fine
}

export async function verifyPayment(
  userId: string,
  input: {
    courseId: string;
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }
) {
  const payment = await Payment.findOne({
    orderId: input.razorpay_order_id,
    userId,
    courseId: input.courseId,
  });
  if (!payment) throw new AppError(404, "Order not found");

  const expected = hmac(
    keySecret,
    `${input.razorpay_order_id}|${input.razorpay_payment_id}`
  );
  if (!safeEqual(expected, input.razorpay_signature)) {
    await Payment.updateOne(
      { _id: payment._id, status: "created" },
      { status: "failed" }
    );
    throw new AppError(400, "Invalid payment signature");
  }

  await fulfill(payment, input.razorpay_payment_id);
  return { success: true };
}

export async function handleWebhook(rawBody: Buffer, signature: string) {
  if (!signature || !safeEqual(hmac(webhookSecret, rawBody), signature))
    throw new AppError(400, "Invalid webhook signature");

  const event = JSON.parse(rawBody.toString("utf8"));
  const entity = event?.payload?.payment?.entity;
  if (!entity?.order_id) return;

  const payment = await Payment.findOne({ orderId: entity.order_id });
  if (!payment) return;

  if (event.event === "payment.captured") {
    await fulfill(payment, entity.id);
  } else if (event.event === "payment.failed") {
    await Payment.updateOne(
      { _id: payment._id, status: "created" },
      { status: "failed", paymentId: entity.id }
    );
  }
}