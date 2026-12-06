import { Schema, model, Types } from "mongoose";

export interface IPayment {
  userId: Types.ObjectId;
  courseId: Types.ObjectId;
  orderId: string;
  paymentId?: string;
  amount: number; // paise
  currency: string;
  status: "created" | "paid" | "failed";
}

const paymentSchema = new Schema<IPayment>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["created", "paid", "failed"], default: "created" },
  },
  { timestamps: true }
);

export const Payment = model<IPayment>("Payment", paymentSchema);