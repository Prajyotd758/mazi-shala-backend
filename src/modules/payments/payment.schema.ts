import { z } from "zod";

export const orderSchema = z.object({
  courseId: z.string().min(1, "courseId is required"),
});

export const verifySchema = z.object({
  courseId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});
