import express from "express";
import {
  getModerationReports,
  submitReport,
  updateReportStatus,
} from "../controllers/moderationController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getModerationReports);
router.post("/", authMiddleware, submitReport);
router.put("/:id", authMiddleware, updateReportStatus);

export default router;
