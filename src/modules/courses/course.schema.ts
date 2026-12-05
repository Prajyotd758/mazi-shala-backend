import { z } from "zod";

const resourceInput = z.object({
  title: z.string().min(1),
  fileRef: z.string().min(1),
  fileName: z.string().min(1),
  size: z.number().default(0),
});

export const createVideoSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150),
  description: z.string().max(300).optional(),
  duration: z
    .number("Duration must be a number")
    .min(0, "Duration must be 0 or more")
    .optional(),
  videoRef: z.string().optional(),
  isFreePreview: z.boolean().optional(),
  resources: z.array(resourceInput).default([]),
});
export const updateVideoSchema = createVideoSchema.partial();

const resourceSchema = z.object({
  _id: z.string().optional(),
  title: z.string().trim().min(1),
  fileRef: z.string().min(1),
  fileName: z.string(),
  size: z.number().min(0).default(0),
});

export const createCourseSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(150),
  description: z.string().optional(),
  thumbnail: z
    .union([
      z.literal(""),
      z.string().trim().url("Thumbnail must be a valid URL"),
    ])
    .optional(),
  price: z
    .number("Price must be a number")
    .min(0, "Price must be 0 or more")
    .optional(),
  isPublished: z.boolean().optional(),
  videos: z.array(createVideoSchema).max(200).optional(),
  resources: resourceSchema.array().default([]),
});

export const updateCourseSchema = createCourseSchema
  .omit({ videos: true })
  .partial();

export const reorderVideosSchema = z.object({
  videoIds: z.array(z.string(), "videoIds must be an array"),
});
