import { z } from "zod";
import { objectId } from "../enrollment/enrollment.schema.js";

const seconds = (name: string) => z.number(`${name} must be a number`).min(0, `${name} must be 0 or more`);

export const savePositionSchema = z.object({
  videoId: z.string().min(1, "videoId is required"),
  position: seconds("Position"),
  duration: seconds("Duration"),
});

export const completeSchema = z.object({
  completed: z.boolean("completed must be boolean"),
});

export const importSchema = z.object({
  items: z.array(
    z.object({
      courseId: objectId("Invalid courseId"),
      lastVideoId: z.string().optional(),
      videos: z.array(
        z.object({
          videoId: z.string().min(1),
          position: seconds("Position"),
          duration: seconds("Duration"),
          completed: z.boolean().default(false),
        })
      ),
    })
  ),
});
