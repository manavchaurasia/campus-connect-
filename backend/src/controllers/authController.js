import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { safeDestroyCloudinaryAsset } from "./uploadController.js";

const PUBLIC_REGISTER_ROLES = ["student", "faculty", "club", "placement"];

function signAuthToken(user) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is not configured.");
  }
  return jwt.sign(
    {
      id: user._id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// @desc Register User
// @route POST /api/auth/register
export const registerUser = async (req, res, next) => {
  try {
    const { name, email, password, role, roll, dept, college, bio, skills } = req.body;

    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and password are required.",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    const requestedRole = (role || "student").toLowerCase();
    if (!PUBLIC_REGISTER_ROLES.includes(requestedRole)) {
      return res.status(403).json({
        success: false,
        message: "Self-registration is only permitted for Student, Faculty, Club, and Placement roles.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingEmail = await User.findOne({ email: normalizedEmail });
    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const cleanRoll = roll ? String(roll).trim() : undefined;
    if (cleanRoll) {
      const existingRoll = await User.findOne({ roll: cleanRoll });
      if (existingRoll) {
        return res.status(409).json({
          success: false,
          message: "An account with this roll / employee identifier already exists.",
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: requestedRole,
      ...(cleanRoll ? { roll: cleanRoll } : {}),
      dept: dept ? String(dept).trim() : "",
      college: college ? String(college).trim() : "Thakur College of Science and Commerce",
      bio: bio ? String(bio).trim() : "",
      skills: Array.isArray(skills) ? skills : [],
      profilePicture: null,
      profilePicturePublicId: null,
      coverImage: null,
      coverImagePublicId: null,
      status: "active",
      isSeedTestUser: false,
    });

    const token = signAuthToken(user);
    const createdUser = await User.findById(user._id).select("-password");

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: createdUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Login User
// @route POST /api/auth/login
export const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    if (user.status === "suspended") {
      return res.status(403).json({
        success: false,
        message: "This account has been suspended by administration.",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = signAuthToken(user);
    const loggedInUser = await User.findById(user._id).select("-password");

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: loggedInUser,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get Current User
// @route GET /api/auth/me
export const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user,
  });
};

// @desc Update Current User Profile & Settings
// @route PUT /api/auth/me
export const updateMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const {
      name,
      bio,
      skills,
      dept,
      college,
      profilePicture,
      profilePicturePublicId,
      coverImage,
      coverImagePublicId,
      settings,
    } = req.body;

    if (typeof name === "string" && name.trim()) user.name = name.trim();
    if (typeof bio === "string") user.bio = bio.trim();
    if (typeof dept === "string") user.dept = dept.trim();
    if (typeof college === "string" && college.trim()) user.college = college.trim();
    if (Array.isArray(skills)) {
      user.skills = skills.map((s) => String(s).trim()).filter(Boolean);
    }

    // Handle profile picture replacement or removal
    if (profilePicture !== undefined) {
      const prevPublicId = user.profilePicturePublicId;
      const nextPublicId = profilePicturePublicId || null;
      if (prevPublicId && prevPublicId !== nextPublicId) {
        await safeDestroyCloudinaryAsset(prevPublicId);
      }
      user.profilePicture = profilePicture || null;
      user.profilePicturePublicId = nextPublicId;
    }

    // Handle cover banner replacement or removal
    if (coverImage !== undefined) {
      const prevCoverId = user.coverImagePublicId;
      const nextCoverId = coverImagePublicId || null;
      if (prevCoverId && prevCoverId !== nextCoverId) {
        await safeDestroyCloudinaryAsset(prevCoverId);
      }
      user.coverImage = coverImage || null;
      user.coverImagePublicId = nextCoverId;
    }

    if (settings && typeof settings === "object") {
      user.settings = {
        ...(user.settings?.toObject ? user.settings.toObject() : user.settings || {}),
        ...settings,
      };
    }

    await user.save();
    const updated = await User.findById(user._id).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: updated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Request password reset
// @route POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !String(email).includes("@")) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid institutional email address.",
      });
    }

    // Do not disclose whether email exists to prevent enumeration
    res.status(200).json({
      success: true,
      message: "If an institutional account matches this email, recovery instructions have been queued.",
    });
  } catch (error) {
    next(error);
  }
};
