import express from "express";
import {
  getJobs,
  createJob,
  applyForJob,
  getMyApplications,
} from "../controllers/jobController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getJobs);
router.get("/my-applications", authMiddleware, getMyApplications);
router.post("/", authMiddleware, createJob);
router.post("/:id/apply", authMiddleware, applyForJob);

export default router;
