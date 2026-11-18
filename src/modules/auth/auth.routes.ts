import { Router } from "express";
import * as c from "./auth.controller.js";
import { validate } from "../../middleware/validate.js";
import { authenticate } from "../../middleware/authenticate.js";
import { registerSchema, loginSchema } from "./auth.schema.js";

const router = Router();

router.post("/register", validate(registerSchema), c.register);
router.post("/login", validate(loginSchema), c.login);
router.post("/refresh", c.refresh);
router.post("/logout", c.logout);
router.get("/me", authenticate, c.me);

export default router;
