import { Schema, model, Types } from "mongoose";

export interface ICourseVideo {
  _id: Types.ObjectId; // this id is the videoId used in progress
  title: string;
  description?: string;
  duration: number; // seconds
  order: number;
  videoRef?: string; // streaming provider id (Bunny Stream GUID), added later
  isFreePreview: boolean;
  resources: Types.DocumentArray<ICourseResource>;
}

export interface ICourse {
  title: string;
  description?: string;
  thumbnail?: string;
  price: number;
  isPublished: boolean;
  videos: Types.DocumentArray<ICourseVideo>;
  createdBy: Types.ObjectId;
}

export interface ICourseResource {
  _id: Types.ObjectId;
  title: string;
  fileRef: string; // path in storage zone
  fileName: string;
  size: number; // bytes
}

const resourceSchema = new Schema<ICourseResource>({
  title: { type: String, required: true, trim: true },
  fileRef: { type: String, required: true },
  fileName: { type: String, required: true },
  size: { type: Number, default: 0 },
});

const videoSchema = new Schema<ICourseVideo>({
  title: { type: String, required: true, trim: true },
  description: { type: String },
  duration: { type: Number, default: 0, min: 0 },
  order: { type: Number, required: true },
  videoRef: { type: String },
  isFreePreview: { type: Boolean, default: false },
  resources: { type: [resourceSchema], default: [] },
});

const courseSchema = new Schema<ICourse>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String },
    thumbnail: { type: String },
    price: { type: Number, required: true, min: 0, default: 0 },
    isPublished: { type: Boolean, default: false },
    videos: { type: [videoSchema], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin", required: true },
  },
  { timestamps: true }
);

export const Course = model<ICourse>("Course", courseSchema);
