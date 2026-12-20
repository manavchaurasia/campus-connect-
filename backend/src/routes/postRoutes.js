import express from "express";
import {
  getPosts,
  createPost,
  toggleLikePost,
  toggleSavePost,
  addComment,
  updatePost,
  deletePost,
} from "../controllers/postController.js";
import authMiddleware, { optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", optionalAuth, getPosts);
router.post("/", authMiddleware, createPost);
router.put("/:id", authMiddleware, updatePost);
router.put("/:id/like", authMiddleware, toggleLikePost);
router.put("/:id/save", authMiddleware, toggleSavePost);
router.post("/:id/comments", authMiddleware, addComment);
router.delete("/:id", authMiddleware, deletePost);

export default router;
