import { Router } from "express";
import * as c from "./admin.controller.js";
import { validate } from "../../middleware/validate.js";
import { authenticateAdmin } from "../../middleware/authenticateAdmin.js";
import { adminLoginSchema } from "./admin.schema.js";

const router = Router();

router.post("/auth/login", validate(adminLoginSchema), c.login);
router.post("/auth/refresh", c.refresh);
router.post("/auth/logout", c.logout);
router.get("/auth/me", authenticateAdmin, c.me);

router.use(authenticateAdmin);
// all future admin routes go below this line and are protected

export default router;
