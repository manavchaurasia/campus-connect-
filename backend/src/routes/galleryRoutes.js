import express from "express";
import {
  getGalleryItems,
  createGalleryItem,
  toggleLikeGalleryItem,
  deleteGalleryItem,
} from "../controllers/galleryController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getGalleryItems);
router.post("/", authMiddleware, createGalleryItem);
router.put("/:id/like", authMiddleware, toggleLikeGalleryItem);
router.delete("/:id", authMiddleware, deleteGalleryItem);

export default router;
