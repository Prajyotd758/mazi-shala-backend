import { Router } from "express";
import multer from "multer";
import * as c from "./resource.controller.js";
import { authenticateAdmin } from "../../middleware/authenticateAdmin.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

const router = Router();
router.post(
  "/admin/resources/upload",
  authenticateAdmin,
  upload.single("file"),
  c.upload
);

export default router;
