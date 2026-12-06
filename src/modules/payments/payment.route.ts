import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { validate } from "../../middleware/validate.js";
import * as c from "./payment.controller.js";
import { orderSchema, verifySchema } from "./payment.schema.js";

const router = Router();

router.post(
  "/payments/order",
  authenticate,
  validate(orderSchema),
  c.createOrder
);
router.post("/payments/verify", authenticate, validate(verifySchema), c.verify);

export default router;
