import express from "express";
import {
  getUploadStatus,
  uploadSingleImage,
  uploadMultipleImages,
  deleteImage,
} from "../controllers/uploadController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { uploadImageMiddleware } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/status", authMiddleware, getUploadStatus);
router.post("/image", authMiddleware, uploadImageMiddleware.single("image"), uploadSingleImage);
router.post("/images", authMiddleware, uploadImageMiddleware.array("images", 4), uploadMultipleImages);
router.delete("/image", authMiddleware, deleteImage);

export default router;
