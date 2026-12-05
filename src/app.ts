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

const app = express();

app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/users", usersRoutes);
app.use("/api", videoRoutes);
app.use("/api", resourceRoutes);
app.use("/api", coursesRoutes);
app.use("/api", enrollmentRoutes);
app.use("/api", progressRoutes);
app.use(errorHandler);

export default app;
