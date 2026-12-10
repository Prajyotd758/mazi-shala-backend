import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import authRoutes from "./modules/auth/auth.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import enrollmentRoutes from "./modules/enrollment/enrollment.routes.js";
import progressRoutes from "./modules/progress/progress.routes.js";
import coursesRoutes from "./modules/courses/course.routes.js";
import usersRoutes from "./modules/user/user.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";
import videoRoutes from "./modules/video/video.routes.js";
import resourceRoutes from "./modules/resource/resource.route.js";
import paymentRoutes from "./modules/payments/payment.route.js";
import { webhook } from "./modules/payments/payment.controller.js";

const app = express();

const allowed = env.CLIENT_URL.split(",").map((s) => s.trim());

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: allowed,
    credentials: true,
  })
);
// after helmet and cors, BEFORE app.use(express.json()):
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  webhook
);
app.use(express.json());
app.use(cookieParser());

// with the other routes:
app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", usersRoutes);
app.use("/api", paymentRoutes);
app.use("/api", videoRoutes);
app.use("/api", resourceRoutes);
app.use("/api", coursesRoutes);
app.use("/api", enrollmentRoutes);
app.use("/api", progressRoutes);
app.use(errorHandler);

export default app;
