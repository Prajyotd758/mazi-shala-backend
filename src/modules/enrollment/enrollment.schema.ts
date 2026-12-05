import { z } from "zod";

export const objectId = (msg: string) => z.string().regex(/^[a-f\d]{24}$/i, msg);

export const enrollSchema = z.object({
  courseId: objectId("Invalid courseId"),
});
