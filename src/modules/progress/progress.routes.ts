import { Router } from "express";
import * as c from "./progress.controller.js";
import { validate } from "../../middleware/validate.js";
import { authenticate } from "../../middleware/authenticate.js";
import { savePositionSchema, completeSchema, importSchema } from "./progress.schema.js";

const router = Router();

router.post("/progress/import", authenticate, validate(importSchema), c.importLocal);
router.get("/progress/:courseId", authenticate, c.get);
router.put("/progress/:courseId", authenticate, validate(savePositionSchema), c.save);
router.patch("/progress/:courseId/video/:videoId", authenticate, validate(completeSchema), c.complete);

export default router;