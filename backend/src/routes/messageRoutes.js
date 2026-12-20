import express from "express";
import {
  getThreads,
  startOrGetThread,
  getThreadMessages,
  sendMessage,
} from "../controllers/messageController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/threads", authMiddleware, getThreads);
router.post("/threads", authMiddleware, startOrGetThread);
router.get("/threads/:threadId", authMiddleware, getThreadMessages);
router.post("/threads/:threadId", authMiddleware, sendMessage);

export default router;
