import type { Request, Response } from "express";
import * as course from "./course.service.js";

const p = (req: Request, key: string) => String(req.params[key]);

export const list = async (_req: Request, res: Response) => {
  res.json(await course.listPublished());
};

export const getOne = async (req: Request, res: Response) => {
  res.json(await course.getPublished(p(req, "id")));
};

export const adminList = async (_req: Request, res: Response) => {
  res.json(await course.listAll());
};

export const adminGetOne = async (req: Request, res: Response) => {
  res.json(await course.getForAdmin(p(req, "id")));
};

export const create = async (req: Request, res: Response) => {
  res.status(201).json(await course.createCourse(req.body, res.locals.adminId));
};

export const update = async (req: Request, res: Response) => {
  res.json(await course.updateCourse(p(req, "id"), req.body));
};

export const remove = async (req: Request, res: Response) => {
  await course.deleteCourse(p(req, "id"));
  res.json({ ok: true });
};

export const addVideo = async (req: Request, res: Response) => {
  res.status(201).json(await course.addVideo(p(req, "id"), req.body));
};

export const updateVideo = async (req: Request, res: Response) => {
  res.json(await course.updateVideo(p(req, "id"), p(req, "videoId"), req.body));
};

export const removeVideo = async (req: Request, res: Response) => {
  await course.removeVideo(p(req, "id"), p(req, "videoId"));
  res.json({ ok: true });
};

export const reorderVideos = async (req: Request, res: Response) => {
  await course.reorderVideos(p(req, "id"), req.body?.videoIds);
  res.json({ ok: true });
};

export const watch = async (req: Request, res: Response) => {
  res.json(await course.getForStudent(p(req, "id")));
};