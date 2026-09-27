import express from "express";
import {
  getProjects,
  createProject,
  joinProject,
} from "../controllers/projectController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProjects);
router.post("/", authMiddleware, createProject);
router.post("/:id/join", authMiddleware, joinProject);

export default router;
