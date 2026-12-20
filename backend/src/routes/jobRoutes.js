import express from "express";
import {
  getJobs,
  createJob,
  deleteJob,
  applyForJob,
  getMyApplications,
} from "../controllers/jobController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getJobs);
router.get("/my-applications", authMiddleware, getMyApplications);
router.post("/", authMiddleware, authorizeRoles("placement", "admin"), createJob);
router.delete("/:id", authMiddleware, authorizeRoles("placement", "admin"), deleteJob);
router.post("/:id/apply", authMiddleware, applyForJob);

export default router;
