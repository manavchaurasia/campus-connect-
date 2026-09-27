import express from "express";
import {
  getLostFound,
  reportLostFound,
  updateLostFoundStatus,
} from "../controllers/lostFoundController.js";

const router = express.Router();

router.get("/", getLostFound);
router.post("/", reportLostFound);
router.put("/:id/status", updateLostFoundStatus);

export default router;
