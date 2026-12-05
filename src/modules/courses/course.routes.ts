import { Router } from "express";
import * as c from "./course.controller.js";
import { validate } from "../../middleware/validate.js";
import { authenticateAdmin } from "../../middleware/authenticateAdmin.js";
import { authenticate } from "../../middleware/authenticate.js";
import { requireEnrollment } from "../../middleware/requireEnrollment.js";
import {
  createCourseSchema,
  updateCourseSchema,
  createVideoSchema,
  updateVideoSchema,
  reorderVideosSchema,
} from "./course.schema.js";

const router = Router();
const admin = [authenticateAdmin];

// Public
router.get("/courses", c.list);
router.get("/courses/:id", c.getOne);

// Admin: courses
router.get("/admin/courses", ...admin, c.adminList);
router.get("/admin/courses/:id", ...admin, c.adminGetOne);
router.post(
  "/courses",
  ...admin,
  (req, _res, next) => {
    console.log(
      "RAW BODY:",
      JSON.stringify(req.body.videos?.map((v: any) => v.resources))
    );
    next();
  },
  validate(createCourseSchema),
  (req, _res, next) => {
    console.log(
      "AFTER ZOD:",
      JSON.stringify(req.body.videos?.map((v: any) => v.resources))
    );
    next();
  },
  c.create
);
router.patch("/courses/:id", ...admin, validate(updateCourseSchema), c.update);
router.delete("/courses/:id", ...admin, c.remove);

router.get("/courses/:id/watch", authenticate, requireEnrollment, c.watch);

// Admin: videos
router.post(
  "/courses/:id/videos",
  ...admin,
  validate(createVideoSchema),
  c.addVideo
);
router.put(
  "/courses/:id/videos/order",
  ...admin,
  validate(reorderVideosSchema),
  c.reorderVideos
);
router.patch(
  "/courses/:id/videos/:videoId",
  ...admin,
  validate(updateVideoSchema),
  c.updateVideo
);
router.delete("/courses/:id/videos/:videoId", ...admin, c.removeVideo);

export default router;
