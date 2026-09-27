import express from "express";
import {
  getPosts,
  createPost,
  toggleLikePost,
  addComment,
  deletePost,
} from "../controllers/postController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getPosts);
router.post("/", authMiddleware, createPost);
router.put("/:id/like", authMiddleware, toggleLikePost);
router.post("/:id/comments", authMiddleware, addComment);
router.delete("/:id", authMiddleware, deletePost);

export default router;
