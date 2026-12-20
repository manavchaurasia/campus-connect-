import LostAndFound from "../models/LostAndFound.js";
import { safeDestroyCloudinaryAsset } from "./uploadController.js";

// @desc Get all lost & found entries (paginated & filterable)
// @route GET /api/lostfound
export const getLostFound = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.type && req.query.type !== "All") {
      filter.type = req.query.type;
    }
    if (req.query.status && req.query.status !== "All") {
      filter.status = req.query.status;
    }

    const [items, total] = await Promise.all([
      LostAndFound.find(filter)
        .populate("reporter", "name email role profilePicture")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      LostAndFound.countDocuments(filter),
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

// @desc Report a lost or found item
// @route POST /api/lostfound
export const reportLostFound = async (req, res, next) => {
  try {
    const { type, item, where, when, contactInfo, desc, imageUrl, imagePublicId } = req.body;

    if (!type || !item || !where) {
      return res.status(400).json({
        success: false,
        message: "Type, item name, and location are required.",
      });
    }

    const code = `INC-${new Date().getFullYear().toString().slice(-2)}-${Math.floor(100 + Math.random() * 900)}`;

    const entry = await LostAndFound.create({
      code,
      type,
      item: String(item).trim(),
      where: String(where).trim(),
      when: when || new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" }),
      by: req.user.name,
      reporter: req.user._id,
      contactInfo: contactInfo || req.user.email,
      desc: desc || "",
      imageUrl: imageUrl || null,
      imagePublicId: imagePublicId || null,
      status: "Open",
    });

    res.status(201).json({
      success: true,
      message: "Incident reported",
      data: entry,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update lost & found status (reporter, faculty, or admin)
// @route PUT /api/lostfound/:id/status
export const updateLostFoundStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const entry = await LostAndFound.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ success: false, message: "Item not found" });
    }

    const isOwner = entry.reporter && entry.reporter.toString() === req.user._id.toString();
    const isStaff = req.user.role === "admin" || req.user.role === "faculty";
    if (!isOwner && !isStaff) {
      return res.status(403).json({ success: false, message: "Not authorized to update this report" });
    }

    entry.status = ["Open", "Resolved", "Claimed"].includes(status) ? status : "Resolved";
    await entry.save();

    res.status(200).json({ success: true, message: "Status updated", data: entry });
  } catch (error) {
    next(error);
  }
};

// @desc Delete lost & found entry
// @route DELETE /api/lostfound/:id
export const deleteLostFound = async (req, res, next) => {
  try {
    const entry = await LostAndFound.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ success: false, message: "Item not found" });
    }
    const isOwner = entry.reporter && entry.reporter.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to delete this entry" });
    }
    if (entry.imagePublicId) {
      await safeDestroyCloudinaryAsset(entry.imagePublicId);
    }
    await entry.deleteOne();
    res.status(200).json({ success: true, message: "Incident removed" });
  } catch (error) {
    next(error);
  }
};
