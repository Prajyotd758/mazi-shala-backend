import { isValidObjectId } from "mongoose";
import type { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import { isEnrolled } from "../enrollment/enrollment.service.js";
import { Progress } from "./progress.model.js";
import type { savePositionSchema, importSchema } from "./progress.schema.js";

const COMPLETE_AT = 0.9;

const recount = (filter: object) =>
  Progress.updateOne(filter, [
    {
      $set: {
        completedCount: {
          $size: { $filter: { input: "$videos", cond: "$$this.completed" } },
        },
      },
    },
  ]);

async function assertAccess(userId: string, courseId: string) {
  if (!isValidObjectId(courseId)) throw new AppError(400, "Invalid courseId");
  if (!(await isEnrolled(userId, courseId)))
    throw new AppError(403, "Not enrolled");
}

export async function getProgress(userId: string, courseId: string) {
  await assertAccess(userId, courseId);
  const doc = await Progress.findOne({ userId, courseId }).lean();
  return doc ?? { courseId, lastVideoId: null, videos: [], completedCount: 0 };
}

// Save position for one video. Frontend should throttle (10-15s, plus pause/unload).
export async function savePosition(
  userId: string,
  courseId: string,
  data: z.infer<typeof savePositionSchema>
) {
  const { videoId, position, duration } = data;
  await assertAccess(userId, courseId);

  const filter = { userId, courseId };
  const reached = duration > 0 && position / duration >= COMPLETE_AT;

  // 1) video already tracked: update it. $max keeps "completed" true once set.
  const updated = await Progress.updateOne(
    { ...filter, "videos.videoId": videoId },
    {
      $set: {
        lastVideoId: videoId,
        "videos.$.position": position,
        "videos.$.duration": duration,
      },
      $max: { "videos.$.completed": reached },
    }
  );

  // 2) first time for this video: add it (creates the document if needed).
  if (updated.matchedCount === 0) {
    try {
      await Progress.updateOne(
        { ...filter, "videos.videoId": { $ne: videoId } },
        {
          $set: { lastVideoId: videoId },
          $push: {
            videos: { videoId, position, duration, completed: reached },
          },
        },
        { upsert: true }
      );
    } catch (err: any) {
      if (err?.code !== 11000) throw err; // lost a race with a parallel request
    }
  }

  await recount(filter);
}

export async function setCompleted(
  userId: string,
  courseId: string,
  videoId: string,
  completed: boolean
) {
  await assertAccess(userId, courseId);
  const filter = { userId, courseId };

  const updated = await Progress.updateOne(
    { ...filter, "videos.videoId": videoId },
    { $set: { lastVideoId: videoId, "videos.$.completed": completed } }
  );

  if (updated.matchedCount === 0) {
    try {
      await Progress.updateOne(
        { ...filter, "videos.videoId": { $ne: videoId } },
        {
          $set: { lastVideoId: videoId },
          $push: { videos: { videoId, position: 0, duration: 0, completed } },
        },
        { upsert: true }
      );
    } catch (err: any) {
      if (err?.code !== 11000) throw err;
    }
  }
  await recount(filter);
}

// One-time import of browser-storage progress. Existing DB progress is never overwritten.
export async function importProgress(
  userId: string,
  data: z.infer<typeof importSchema>
) {
  let imported = 0;

  for (const item of data.items) {
    if (!(await isEnrolled(userId, item.courseId))) continue;

    const filter = { userId, courseId: item.courseId };
    const r = await Progress.updateOne(
      filter,
      { $setOnInsert: { lastVideoId: item.lastVideoId, videos: item.videos } },
      { upsert: true }
    );
    if (r.upsertedCount) {
      await recount(filter);
      imported++;
    }
  }
  return { imported };
}
