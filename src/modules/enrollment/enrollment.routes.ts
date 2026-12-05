import { Router } from "express";
import * as c from "./enrollment.controller.js";
import { validate } from "../../middleware/validate.js";
import { authenticate } from "../../middleware/authenticate.js";
import { enrollSchema } from "./enrollment.schema.js";

const router = Router();

router.post("/enroll", authenticate, validate(enrollSchema), c.enroll);
router.get("/my-courses", authenticate, c.myCourses);
router.get("/enrollments/:courseId", authenticate, c.status);

export default router;