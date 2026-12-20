import MarketItem from "../models/MarketItem.js";
import { safeDestroyCloudinaryAsset } from "./uploadController.js";

// @desc Get all marketplace items (paginated & filterable)
// @route GET /api/market
export const getMarketItems = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const skip = (page - 1) * limit;

    const filter = { isSold: false };
    if (req.query.cat && req.query.cat !== "All") {
      filter.cat = req.query.cat;
    }
    if (req.query.q) {
      const q = String(req.query.q).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { desc: { $regex: q, $options: "i" } },
      ];
    }

    const [items, total] = await Promise.all([
      MarketItem.find(filter)
        .populate("seller", "name email dept role profilePicture")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      MarketItem.countDocuments(filter),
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

// @desc Create a marketplace listing
// @route POST /api/market
export const createMarketItem = async (req, res, next) => {
  try {
    const { title, price, cond, cat, desc, imageUrl, imagePublicId } = req.body;

    if (!title || !price || !cat) {
      return res.status(400).json({
        success: false,
        message: "Title, price, and category are required.",
      });
    }

    const item = await MarketItem.create({
      title: String(title).trim(),
      price: String(price).trim(),
      cond: cond || "Good",
      cat,
      desc: desc || "",
      imageUrl: imageUrl || null,
      imagePublicId: imagePublicId || null,
      seller: req.user._id,
      sellerName: req.user.name,
      sellerEmail: req.user.email,
    });

    const populated = await MarketItem.findById(item._id).populate(
      "seller",
      "name email dept role profilePicture"
    );

    res.status(201).json({
      success: true,
      message: "Listing created successfully",
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Mark item as sold
// @route PUT /api/market/:id/sold
export const markItemSold = async (req, res, next) => {
  try {
    const item = await MarketItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Item not found" });
    }

    if (item.seller.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    item.isSold = true;
    await item.save();

    res.status(200).json({ success: true, message: "Marked as sold", data: item });
  } catch (error) {
    next(error);
  }
};

// @desc Delete marketplace listing
// @route DELETE /api/market/:id
export const deleteMarketItem = async (req, res, next) => {
  try {
    const item = await MarketItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Item not found" });
    }
    if (item.seller.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }
    if (item.imagePublicId) {
      await safeDestroyCloudinaryAsset(item.imagePublicId);
    }
    await item.deleteOne();
    res.status(200).json({ success: true, message: "Listing deleted" });
  } catch (error) {
    next(error);
  }
};
