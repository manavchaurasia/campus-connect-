import MarketItem from "../models/MarketItem.js";

// @desc Get all marketplace items
// @route GET /api/market
export const getMarketItems = async (req, res) => {
  try {
    const items = await MarketItem.find({ isSold: false }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create a marketplace listing
// @route POST /api/market
export const createMarketItem = async (req, res) => {
  try {
    const { title, price, cond, cat, desc, imageUrl } = req.body;

    const item = await MarketItem.create({
      title,
      price,
      cond: cond || "Good",
      cat,
      desc: desc || "",
      imageUrl: imageUrl || "",
      seller: req.user.id,
      sellerName: req.user.name,
      sellerEmail: req.user.email,
    });

    res.status(201).json({ success: true, message: "Listing created successfully", data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Mark item as sold
// @route PUT /api/market/:id/sold
export const markItemSold = async (req, res) => {
  try {
    const item = await MarketItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: "Item not found" });
    }

    if (item.seller.toString() !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized" });
    }

    item.isSold = true;
    await item.save();

    res.status(200).json({ success: true, message: "Marked as sold", data: item });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
