import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import connectDB, { isDbConnected } from "./src/config/db.js";
import { isCloudinaryConfigured, isBlobConfigured, UPLOADS_ROOT } from "./src/config/cloudinary.js";
import { requireDb, notFoundHandler, errorHandler } from "./src/middleware/errorMiddleware.js";

import authRoutes from "./src/routes/authRoutes.js";
import userRoutes from "./src/routes/userRoutes.js";
import uploadRoutes from "./src/routes/uploadRoutes.js";
import postRoutes from "./src/routes/postRoutes.js";
import eventRoutes from "./src/routes/eventRoutes.js";
import jobRoutes from "./src/routes/jobRoutes.js";
import projectRoutes from "./src/routes/projectRoutes.js";
import marketRoutes from "./src/routes/marketRoutes.js";
import lostFoundRoutes from "./src/routes/lostFoundRoutes.js";
import galleryRoutes from "./src/routes/galleryRoutes.js";
import messageRoutes from "./src/routes/messageRoutes.js";
import notificationRoutes from "./src/routes/notificationRoutes.js";
import moderationRoutes from "./src/routes/moderationRoutes.js";
import dashboardRoutes from "./src/routes/dashboardRoutes.js";

dotenv.config();

const app = express();
if (process.env.VERCEL) {
  app.set("trust proxy", 1);
}

// Security & logging middleware
const allowedOrigins = [
  ...(process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
  ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ...(process.env.VERCEL_BRANCH_URL ? [`https://${process.env.VERCEL_BRANCH_URL}`] : []),
  ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
    : []),
];

const VERCEL_TEAM_PREVIEW_ORIGIN_RE = /^https:\/\/campus-connect(?:-[a-z0-9-]+)*-manav-9ff4\.vercel\.app$/i;

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.includes(origin) || VERCEL_TEAM_PREVIEW_ORIGIN_RE.test(origin)) {
        return cb(null, true);
      }
      return cb(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use("/uploads", express.static(UPLOADS_ROOT));
if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  validate: { forwardedHeader: false },
  message: { success: false, message: "Too many auth requests, please try again shortly." },
});

app.get("/", async (req, res) => {
  await connectDB();
  res.json({
    success: true,
    service: "CampusConnect API",
    dbConnected: isDbConnected(),
    cloudinaryConfigured: isCloudinaryConfigured(),
    blobConfigured: isBlobConfigured(),
  });
});

app.get("/api/health", async (req, res) => {
  await connectDB();
  res.status(isDbConnected() ? 200 : 503).json({
    success: isDbConnected(),
    dbConnected: isDbConnected(),
    cloudinaryConfigured: isCloudinaryConfigured(),
    blobConfigured: isBlobConfigured(),
    timestamp: new Date().toISOString(),
  });
});

// Ensure MongoDB connection on API endpoints
app.use("/api/auth", requireDb, authLimiter, authRoutes);
app.use("/api/users", requireDb, userRoutes);
app.use("/api/uploads", requireDb, uploadRoutes);
app.use("/api/posts", requireDb, postRoutes);
app.use("/api/events", requireDb, eventRoutes);
app.use("/api/jobs", requireDb, jobRoutes);
app.use("/api/projects", requireDb, projectRoutes);
app.use("/api/market", requireDb, marketRoutes);
app.use("/api/lostfound", requireDb, lostFoundRoutes);
app.use("/api/gallery", requireDb, galleryRoutes);
app.use("/api/messages", requireDb, messageRoutes);
app.use("/api/notifications", requireDb, notificationRoutes);
app.use("/api/moderation", requireDb, moderationRoutes);
app.use("/api/dashboard", requireDb, dashboardRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (!process.env.VERCEL && process.env.NODE_ENV !== "test") {
  connectDB();
  app.listen(PORT, () => {
    console.log(`CampusConnect backend running on port ${PORT}`);
  });
}

export default app;
