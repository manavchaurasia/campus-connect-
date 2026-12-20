import express from "express";
import {
  getLostFound,
  reportLostFound,
  updateLostFoundStatus,
  deleteLostFound,
} from "../controllers/lostFoundController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getLostFound);
router.post("/", authMiddleware, reportLostFound);
router.put("/:id/status", authMiddleware, updateLostFoundStatus);
router.delete("/:id", authMiddleware, deleteLostFound);

export default router;
