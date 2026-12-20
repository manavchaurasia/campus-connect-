import mongoose from "mongoose";
import connectDB, { isDbConnected } from "../config/db.js";

export async function requireDb(req, res, next) {
  if (!isDbConnected()) {
    await connectDB();
  }
  if (!isDbConnected()) {
    console.error(
      `requireDb returning 503 on ${req.method} ${req.originalUrl} (readyState=${mongoose.connection.readyState})`
    );
    return res.status(503).json({
      success: false,
      message: "Database unavailable. Please check MongoDB connection.",
    });
  }
  next();
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  if (err?.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({
      success: false,
      message: "Image exceeds the maximum allowed size of 5 MB.",
    });
  }

  if (err?.code === "LIMIT_FILE_COUNT") {
    return res.status(400).json({
      success: false,
      message: "Too many files uploaded at once (maximum 4 images).",
    });
  }

  if (err?.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(", ") || "Validation failed",
    });
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${field}.`,
    });
  }

  if (err?.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource ID format.",
    });
  }

  const statusCode = err?.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    code: err?.code,
    message: err?.message || "Internal server error",
  });
}
