import { Router } from "express";
import * as c from "./user.controller.js";
import { validate } from "../../middleware/validate.js";
import { authenticate } from "../../middleware/authenticate.js";
import { updateMeSchema } from "./user.schema.js";

const router = Router();

router.patch("/me", authenticate, validate(updateMeSchema), c.updateMe);

export default router;
