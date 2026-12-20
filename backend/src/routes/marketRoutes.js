import express from "express";
import {
  getMarketItems,
  createMarketItem,
  markItemSold,
  deleteMarketItem,
} from "../controllers/marketController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getMarketItems);
router.post("/", authMiddleware, createMarketItem);
router.put("/:id/sold", authMiddleware, markItemSold);
router.delete("/:id", authMiddleware, deleteMarketItem);

export default router;
