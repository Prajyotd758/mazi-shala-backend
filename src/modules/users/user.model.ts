import { Schema, model } from "mongoose";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    surname: { type: String, trim: true },
    contact: { type: String, required: true, unique: true, trim: true },
    email: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    state: { type: String },
    district: { type: String },
    taluka: { type: String, trim: true },
    city: { type: String },
    profession: { type: String, enum: ["student", "teacher", "clerk"] },
    password: { type: String, required: true, select: false },
    role: { type: String, enum: ["student", "admin"], default: "student" },
  },
  { timestamps: true }
);

userSchema.set("toJSON", {
  transform: (_doc, ret: Record<string, any>) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.password;
    return ret;
  },
});

export const User = model("User", userSchema);
