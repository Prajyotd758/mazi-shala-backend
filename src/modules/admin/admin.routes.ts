import { Router } from "express";
import * as c from "./admin.controller.js";
import { validate } from "../../middleware/validate.js";
import { authenticateAdmin } from "../../middleware/authenticateAdmin.js";
import { adminLoginSchema } from "./admin.schema.js";
import * as learner from "../learner/learner.controller.js";
import { dashboard } from "./dashboard.controller.js";
import {
  createLearnerSchema,
  updateLearnerSchema,
  enrollSchema,
} from "../learner/learner.schema.js";

const router = Router();

router.post("/auth/login", validate(adminLoginSchema), c.login);
router.post("/auth/refresh", c.refresh);
router.post("/auth/logout", c.logout);
router.get("/auth/me", authenticateAdmin, c.me);

// router.use((req, _res, next) => {
//   console.log(
//     "[admin]",
//     req.method,
//     req.originalUrl,
//     "| auth header:",
//     !!req.headers.authorization,
//     "| cookies:",
//     Object.keys(req.cookies ?? {}),
//     "| origin:",
//     req.headers.origin
//   );
//   next();
// });

router.use(authenticateAdmin);
router.get("/learners", learner.list);
router.post("/learners", validate(createLearnerSchema), learner.create);
router.get("/learners/:id", learner.getOne);
router.patch("/learners/:id", validate(updateLearnerSchema), learner.update);
router.delete("/learners/:id", learner.remove);
router.post("/learners/:id/enroll", validate(enrollSchema), learner.enroll);
router.delete("/learners/:id/enroll/:courseId", learner.unenroll);
router.get("/dashboard", dashboard);
// all future admin routes go below this line and are protected

export default router;
