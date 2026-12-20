import GalleryItem from "../models/GalleryItem.js";
import { safeDestroyCloudinaryAsset } from "./uploadController.js";

// @desc Get shared campus gallery photos (paginated & filterable)
// @route GET /api/gallery
export const getGalleryItems = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(48, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.category && req.query.category !== "All") {
      filter.category = req.query.category;
    }
    if (req.query.q) {
      const q = String(req.query.q).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { caption: { $regex: q, $options: "i" } },
        { uploaderName: { $regex: q, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      GalleryItem.find(filter)
        .populate("uploadedBy", "name email role dept profilePicture")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      GalleryItem.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: items.length,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: items,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create shared gallery item
// @route POST /api/gallery
export const createGalleryItem = async (req, res, next) => {
  try {
    const { title, caption, category, imageUrl, imagePublicId, width, height, format, bytes } = req.body;

    if (!title || !imageUrl || !imagePublicId) {
      return res.status(400).json({
        success: false,
        message: "Title and an uploaded image are required.",
      });
    }

    const item = await GalleryItem.create({
      title: String(title).trim(),
      caption: caption ? String(caption).trim() : "",
      category: category || "Campus Life",
      imageUrl,
      imagePublicId,
      width: Number(width) || 0,
      height: Number(height) || 0,
      format: format || "",
      bytes: Number(bytes) || 0,
      uploadedBy: req.user._id,
      uploaderName: req.user.name,
      uploaderRole: req.user.role,
      uploaderDept: req.user.dept || "",
    });

    const populated = await GalleryItem.findById(item._id).populate(
      "uploadedBy",
      "name email role dept profilePicture"
    );

    res.status(201).json({
      success: true,
      message: "Photo published to Campus Gallery",
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Like / unlike gallery photo
// @route PUT /api/gallery/:id/like
export const toggleLikeGalleryItem = async (req, res, next) => {
  try {
    const item = await GalleryItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Gallery item not found" });
    }

    const userId = req.user._id.toString();
    const isLiked = item.likes.some((id) => id.toString() === userId);
    if (isLiked) {
      item.likes = item.likes.filter((id) => id.toString() !== userId);
    } else {
      item.likes.push(req.user._id);
    }
    await item.save();

    res.status(200).json({ success: true, likes: item.likes });
  } catch (error) {
    next(error);
  }
};

// @desc Delete gallery item (owner or admin)
// @route DELETE /api/gallery/:id
export const deleteGalleryItem = async (req, res, next) => {
  try {
    const item = await GalleryItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Gallery item not found" });
    }

    if (item.uploadedBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to delete this photo" });
    }

    await safeDestroyCloudinaryAsset(item.imagePublicId);
    await item.deleteOne();

    res.status(200).json({ success: true, message: "Photo removed from gallery" });
  } catch (error) {
    next(error);
  }
};
