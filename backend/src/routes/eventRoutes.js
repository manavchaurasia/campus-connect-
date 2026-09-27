import express from "express";
import {
  getEvents,
  createEvent,
  registerForEvent,
  getMyRegistrations,
} from "../controllers/eventController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getEvents);
router.get("/my-registrations", authMiddleware, getMyRegistrations);
router.post("/", authMiddleware, createEvent);
router.post("/:id/register", authMiddleware, registerForEvent);

export default router;
