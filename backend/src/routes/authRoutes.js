import express from "express";
// Import the controller functions for authentication 
// These functions handle the logic for registering, logging in, and getting the current user
import {
  registerUser,
  loginUser,
  getMe,
} from "../controllers/authController.js";

import authMiddleware from "../middleware/authMiddleware.js";
console.log("Auth routes loaded");

const router = express.Router();

// Register User
router.post("/register", registerUser);
// Login User
router.post("/login", loginUser);
// Get Current User
router.get("/me", authMiddleware, getMe);
export default router;