import express from "express";
import {
  getProjects,
  createProject,
  joinProject,
  deleteProject,
} from "../controllers/projectController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getProjects);
router.post("/", authMiddleware, createProject);
router.post("/:id/join", authMiddleware, joinProject);
router.delete("/:id", authMiddleware, deleteProject);

export default router;
