import { Router } from "express";
import * as c from "./video.controller.js";
// import your existing admin auth middleware
import { authenticateAdmin } from "../../middleware/authenticateAdmin.js";

const router = Router();
router.post("/admin/videos/upload-init", authenticateAdmin, c.uploadInit);
export default router;
