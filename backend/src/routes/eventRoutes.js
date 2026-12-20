import express from "express";
import {
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  cancelEventRegistration,
  getMyRegistrations,
} from "../controllers/eventController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getEvents);
router.get("/my-registrations", authMiddleware, getMyRegistrations);
router.post("/", authMiddleware, authorizeRoles("club", "faculty", "placement", "admin"), createEvent);
router.put("/:id", authMiddleware, authorizeRoles("club", "faculty", "placement", "admin"), updateEvent);
router.delete("/:id", authMiddleware, authorizeRoles("club", "faculty", "placement", "admin"), deleteEvent);
router.post("/:id/register", authMiddleware, registerForEvent);
router.delete("/:id/register", authMiddleware, cancelEventRegistration);

export default router;
