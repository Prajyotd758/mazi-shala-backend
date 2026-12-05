import { z } from "zod";

const contact = z.string().regex(/^[6-9]\d{9}$/, "Invalid mobile number");

export const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  surname: z.string().min(1, "Surname is required"),
  contact,
  email: z.string().email("Invalid email"),
  state: z.string().min(1, "State is required"),
  district: z.string().min(1, "District is required"),
  taluka: z.string().min(1, "Taluka is required"),
  city: z.string().min(1, "City is required"),
  profession: z.enum(["student", "teacher", "clerk"]),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const loginSchema = z.object({
  contact,
  password: z.string().min(1, "Password is required"),
});
