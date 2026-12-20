import express from "express";
import {
  getUsers,
  getClubs,
  getUserById,
  updateUserStatus,
} from "../controllers/userController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getUsers);
router.get("/clubs", authMiddleware, getClubs);
router.get("/:id", authMiddleware, getUserById);
router.patch("/:id/status", authMiddleware, authorizeRoles("admin"), updateUserStatus);

export default router;
