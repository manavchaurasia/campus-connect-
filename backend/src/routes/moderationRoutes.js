import express from "express";
import {
  getModerationReports,
  submitReport,
  updateReportStatus,
} from "../controllers/moderationController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, authorizeRoles("admin"), getModerationReports);
router.post("/", authMiddleware, submitReport);
router.put("/:id", authMiddleware, authorizeRoles("admin"), updateReportStatus);

export default router;
