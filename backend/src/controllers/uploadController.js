import MediaAsset from "../models/MediaAsset.js";
import User from "../models/User.js";
import Post from "../models/Post.js";
import Event from "../models/Event.js";
import MarketItem from "../models/MarketItem.js";
import LostAndFound from "../models/LostAndFound.js";
import Project from "../models/Project.js";
import GalleryItem from "../models/GalleryItem.js";
import {
  isCloudinaryConfigured,
  isBlobConfigured,
  uploadImageAsset,
  deleteImageAsset,
} from "../config/cloudinary.js";
import { hasValidImageMagicBytes } from "../middleware/uploadMiddleware.js";

const ALLOWED_FOLDERS = new Set([
  "profiles",
  "banners",
  "posts",
  "events",
  "market",
  "lostfound",
  "projects",
  "gallery",
  "clubs",
  "assignments",
  "general",
]);

function normalizeFolder(raw) {
  const clean = String(raw || "general").toLowerCase().trim();
  return ALLOWED_FOLDERS.has(clean) ? clean : "general";
}

function getBaseUrl(req) {
  const proto = req.headers["x-forwarded-proto"] || req.protocol || "http";
  const host = req.get("host");
  return host ? `${proto}://${host}` : "";
}

async function processSingleFile(file, userId, folder, baseUrl) {
  if (!hasValidImageMagicBytes(file.buffer)) {
    const err = new Error(`Invalid image binary signature for file "${file.originalname}".`);
    err.statusCode = 400;
    throw err;
  }

  const uploaded = await uploadImageAsset(file.buffer, {
    folder,
    mimeType: file.mimetype,
    originalName: file.originalname,
    baseUrl,
  });

  const asset = await MediaAsset.create({
    owner: userId,
    url: uploaded.url,
    publicId: uploaded.publicId,
    folder,
    format: uploaded.format || "",
    bytes: uploaded.bytes || file.size || 0,
    width: uploaded.width || 0,
    height: uploaded.height || 0,
    originalName: file.originalname || "",
    mimeType: file.mimetype || "",
  });

  return {
    assetId: asset._id,
    provider: uploaded.provider,
    url: asset.url,
    publicId: asset.publicId,
    folder: asset.folder,
    format: asset.format,
    bytes: asset.bytes,
    width: asset.width,
    height: asset.height,
    originalName: asset.originalName,
  };
}

export const getUploadStatus = async (req, res) => {
  const cloudinaryActive = isCloudinaryConfigured();
  const blobActive = isBlobConfigured();
  res.status(200).json({
    success: true,
    storageProvider: cloudinaryActive ? "cloudinary" : blobActive ? "vercel-blob" : "local",
    cloudinaryConfigured: cloudinaryActive,
    blobConfigured: blobActive,
    maxSizeMB: 5,
    allowedFormats: ["jpg", "jpeg", "png", "webp"],
  });
};

export const uploadSingleImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No image file provided. Please select a JPG, JPEG, PNG, or WEBP image.",
      });
    }

    const folder = normalizeFolder(req.body?.folder || req.query?.folder);
    const data = await processSingleFile(req.file, req.user._id, folder, getBaseUrl(req));

    res.status(201).json({
      success: true,
      message: "Image uploaded successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const uploadMultipleImages = async (req, res, next) => {
  try {
    const files = req.files || [];
    if (!files.length) {
      return res.status(400).json({
        success: false,
        message: "No image files provided.",
      });
    }

    const folder = normalizeFolder(req.body?.folder || req.query?.folder);
    const baseUrl = getBaseUrl(req);
    const uploadedList = [];
    for (const file of files) {
      const item = await processSingleFile(file, req.user._id, folder, baseUrl);
      uploadedList.push(item);
    }

    res.status(201).json({
      success: true,
      message: `${uploadedList.length} image(s) uploaded successfully`,
      data: uploadedList,
    });
  } catch (error) {
    next(error);
  }
};

export async function canUserDeleteAsset(publicId, user) {
  if (!publicId || !user) return false;
  if (user.role === "admin") return true;

  const asset = await MediaAsset.findOne({ publicId });
  if (asset) {
    return asset.owner.toString() === user._id.toString();
  }

  const userIdStr = user._id.toString();
  if (user.profilePicturePublicId === publicId || user.coverImagePublicId === publicId) {
    return true;
  }

  const [post, event, market, lf, project, gallery] = await Promise.all([
    Post.findOne({ "images.publicId": publicId, author: userIdStr }).select("_id"),
    Event.findOne({ bannerPublicId: publicId, organizer: userIdStr }).select("_id"),
    MarketItem.findOne({ imagePublicId: publicId, seller: userIdStr }).select("_id"),
    LostAndFound.findOne({ imagePublicId: publicId, reporter: userIdStr }).select("_id"),
    Project.findOne({ coverImagePublicId: publicId, owner: userIdStr }).select("_id"),
    GalleryItem.findOne({ imagePublicId: publicId, uploadedBy: userIdStr }).select("_id"),
  ]);

  return Boolean(post || event || market || lf || project || gallery);
}

export async function safeDestroyCloudinaryAsset(publicId) {
  if (!publicId) return;
  try {
    await deleteImageAsset(publicId);
    await MediaAsset.deleteOne({ publicId });
  } catch (err) {
    console.warn(`Image cleanup failed for ${publicId}:`, err.message);
  }
}

export const deleteImage = async (req, res, next) => {
  try {
    const publicId = req.body?.publicId || req.query?.publicId;
    if (!publicId || typeof publicId !== "string") {
      return res.status(400).json({
        success: false,
        message: "publicId is required to delete an image.",
      });
    }

    const allowed = await canUserDeleteAsset(publicId, req.user);
    if (!allowed) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this image.",
      });
    }

    const result = await deleteImageAsset(publicId);
    await MediaAsset.deleteOne({ publicId });

    await User.updateMany(
      { profilePicturePublicId: publicId },
      { $set: { profilePicture: null, profilePicturePublicId: null } }
    );
    await User.updateMany(
      { coverImagePublicId: publicId },
      { $set: { coverImage: null, coverImagePublicId: null } }
    );

    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
      result,
    });
  } catch (error) {
    next(error);
  }
};
