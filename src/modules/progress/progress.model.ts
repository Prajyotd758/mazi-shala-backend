import { Schema, model, Types } from "mongoose";

export interface IVideoProgress {
  videoId: string;
  position: number; // seconds
  duration: number; // seconds
  completed: boolean;
}

export interface IProgress {
  userId: Types.ObjectId;
  courseId: Types.ObjectId;
  lastVideoId?: string;
  videos: IVideoProgress[];
  completedCount: number;
  updatedAt: Date;
}

const videoSchema = new Schema<IVideoProgress>(
  {
    videoId: { type: String, required: true },
    position: { type: Number, default: 0, min: 0 },
    duration: { type: Number, default: 0, min: 0 },
    completed: { type: Boolean, default: false },
  },
  { _id: false }
);

const progressSchema = new Schema<IProgress>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    courseId: { type: Schema.Types.ObjectId, ref: "Course", required: true },
    lastVideoId: { type: String },
    videos: { type: [videoSchema], default: [] },
    completedCount: { type: Number, default: 0 },
  },
  { timestamps: { createdAt: false, updatedAt: true } }
);

progressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export const Progress = model<IProgress>("Progress", progressSchema);
