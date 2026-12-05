import crypto from "crypto";
import { isValidObjectId } from "mongoose";
import type { z } from "zod";
import { AppError } from "../../utils/AppError.js";
import { Enrollment } from "../enrollment/enrollment.model.js";
import { Course } from "./course.model.js";
import { deleteBunnyVideo } from "../video/video.service.js";
import { signedFileUrl, deleteResource } from "../resource/resource.service.js"; // NEW
import type {
  createCourseSchema,
  updateCourseSchema,
  createVideoSchema,
  updateVideoSchema,
} from "./course.schema.js";

async function getOr404(id: string) {
  if (!isValidObjectId(id)) throw new AppError(400, "Invalid course id");
  const course = await Course.findById(id);
  if (!course) throw new AppError(404, "Course not found");
  return course;
}

// NEW: file refs of all resources in a list of videos
const resRefs = (videos: { resources?: { fileRef: string }[] }[]) =>
  videos.flatMap((v) => (v.resources ?? []).map((r) => r.fileRef));

// ---------- Public ----------
// (listPublished and getPublished unchanged: no resources exposed)

export async function listPublished() {
  const courses = await Course.find({ isPublished: true })
    .select("title description thumbnail price videos.duration")
    .sort({ createdAt: -1 })
    .lean();

  return courses.map(({ videos, ...c }) => ({
    ...c,
    videoCount: videos.length,
    totalDuration: videos.reduce((s, v) => s + v.duration, 0),
  }));
}

export async function getPublished(id: string) {
  if (!isValidObjectId(id)) throw new AppError(400, "Invalid course id");
  const course = await Course.findOne({ _id: id, isPublished: true }).lean();
  if (!course) throw new AppError(404, "Course not found");

  return {
    _id: course._id,
    title: course.title,
    description: course.description,
    thumbnail: course.thumbnail,
    price: course.price,
    videos: [...course.videos]
      .sort((a, b) => a.order - b.order)
      .map((v) => ({
        _id: v._id,
        title: v.title,
        description: v.description,
        duration: v.duration,
        order: v.order,
        isFreePreview: v.isFreePreview,
      })),
  };
}

// ---------- Admin: courses ----------

export const listAll = () => Course.find().sort({ createdAt: -1 }).lean();

export async function getForAdmin(id: string) {
  const course = (await getOr404(id)).toObject();
  course.videos.sort((a, b) => a.order - b.order);
  return course; // includes resources[].fileRef for the edit page
}

export async function createCourse(
  data: z.infer<typeof createCourseSchema>,
  adminId: string
) {
  const { videos = [], ...rest } = data;
  // return Course.create({
  //   ...rest,
  //   createdBy: adminId,
  //   videos: videos.map((v, i) => ({ ...v, order: i + 1 })),
  // });
  const doc = await Course.create({
    ...rest,
    createdBy: adminId,
    videos: videos.map((v, i) => ({ ...v, order: i + 1 })),
  });
  console.log("SAVED:", JSON.stringify(doc.videos.map((v) => v.resources)));
  return doc;
}

export async function updateCourse(
  id: string,
  data: z.infer<typeof updateCourseSchema>
) {
  const course = await getOr404(id);
  const oldRefs = resRefs(course.videos); // NEW
  course.set(data);
  await course.save();
  // NEW: delete files no longer referenced
  const keep = new Set(resRefs(course.videos));
  oldRefs.filter((r) => !keep.has(r)).forEach(deleteResource);
  return course;
}

export async function deleteCourse(id: string) {
  const course = await getOr404(id);
  if (await Enrollment.exists({ courseId: course._id }))
    throw new AppError(409, "Course has enrollments. Unpublish it instead");
  const refs = course.videos.map((v) => v.videoRef).filter(Boolean) as string[];
  const files = resRefs(course.videos); // NEW
  await course.deleteOne();
  refs.forEach(deleteBunnyVideo);
  files.forEach(deleteResource); // NEW
}

// ---------- Admin: videos ----------

export async function addVideo(
  id: string,
  data: z.infer<typeof createVideoSchema>
) {
  const course = await getOr404(id);
  const order = course.videos.reduce((m, v) => Math.max(m, v.order), 0) + 1;
  course.videos.push({ ...data, order } as any);
  await course.save();
  return course.videos[course.videos.length - 1];
}

export async function updateVideo(
  id: string,
  videoId: string,
  data: z.infer<typeof updateVideoSchema>
) {
  const course = await getOr404(id);
  const video = course.videos.id(videoId);
  if (!video) throw new AppError(404, "Video not found");
  const oldRef = video.videoRef;
  const oldFiles = resRefs([video]); // NEW
  video.set(data);
  await course.save();
  if (oldRef && data.videoRef && data.videoRef !== oldRef)
    deleteBunnyVideo(oldRef);
  // NEW: delete removed resource files
  const keep = new Set(resRefs([video]));
  oldFiles.filter((r) => !keep.has(r)).forEach(deleteResource);
  return video;
}

export async function removeVideo(id: string, videoId: string) {
  const course = await getOr404(id);
  const video = course.videos.id(videoId);
  if (!video) throw new AppError(404, "Video not found");
  const ref = video.videoRef;
  const files = resRefs([video]); // NEW
  video.deleteOne();
  await course.save();
  if (ref) deleteBunnyVideo(ref);
  files.forEach(deleteResource); // NEW
}

export async function reorderVideos(id: string, ids: string[]) {
  const course = await getOr404(id);
  if (ids.length !== course.videos.length)
    throw new AppError(400, "videoIds must list every video of the course");

  ids.forEach((vid, i) => {
    const video = course.videos.id(vid);
    if (!video) throw new AppError(400, `Unknown video id ${vid}`);
    video.order = i + 1;
  });
  await course.save();
}

// ---------- Student ----------

function signedEmbed(guid: string) {
  const expires = Math.floor(Date.now() / 1000) + 4 * 3600;
  const token = crypto
    .createHash("sha256")
    .update(process.env.BUNNY_TOKEN_KEY! + guid + expires)
    .digest("hex");
  return `https://player.mediadelivery.net/embed/${process.env.BUNNY_LIBRARY_ID}/${guid}?token=${token}&expires=${expires}`;
}

export async function getForStudent(id: string) {
  if (!isValidObjectId(id)) throw new AppError(400, "Invalid course id"); // NEW
  const course = await Course.findOne({ _id: id, isPublished: true }).lean();
  if (!course) throw new AppError(404, "Course not found");
  return {
    _id: course._id,
    title: course.title,
    videos: [...course.videos]
      .sort((a, b) => a.order - b.order)
      .map((v) => ({
        _id: v._id,
        title: v.title,
        description: v.description, // NEW
        duration: v.duration,
        url: v.videoRef ? signedEmbed(v.videoRef) : undefined,
        resources: (v.resources ?? []).map((r) => ({
          _id: r._id,
          title: r.title,
          fileName: r.fileName,
          size: r.size,
          url: signedFileUrl(r.fileRef),
        })),
      })),
  };
}
