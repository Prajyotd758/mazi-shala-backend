import { Schema, model, Types } from "mongoose";

export interface IEnrollment {
  userId: Types.ObjectId;
  courseId: Types.ObjectId;
  amountPaid: number;
  paymentId?: string;
  status: "active" | "refunded";
  purchasedAt: Date;
}

const enrollmentSchema = new Schema<IEnrollment>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
  amountPaid: { type: Number, required: true, min: 0 },
  paymentId: { type: String },
  status: { type: String, enum: ["active", "refunded"], default: "active" },
  purchasedAt: { type: Date, default: Date.now },
});

enrollmentSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export const Enrollment = model<IEnrollment>("Enrollment", enrollmentSchema);
