import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./src/config/db.js";
import authRoutes from "./src/routes/authRoutes.js";
import postRoutes from "./src/routes/postRoutes.js";
import eventRoutes from "./src/routes/eventRoutes.js";
import jobRoutes from "./src/routes/jobRoutes.js";
import projectRoutes from "./src/routes/projectRoutes.js";
import marketRoutes from "./src/routes/marketRoutes.js";
import lostFoundRoutes from "./src/routes/lostFoundRoutes.js";
import notificationRoutes from "./src/routes/notificationRoutes.js";
import moderationRoutes from "./src/routes/moderationRoutes.js";

dotenv.config();

connectDB();

const app = express();

app.use(express.json());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/market", marketRoutes);
app.use("/api/lostfound", lostFoundRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/moderation", moderationRoutes);

app.get("/", (req, res) => {
  res.send("CampusConnect backend is running");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});