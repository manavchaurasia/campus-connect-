import LostAndFound from "../models/LostAndFound.js";

// @desc Get all lost & found entries
// @route GET /api/lostfound
export const getLostFound = async (req, res) => {
  try {
    const items = await LostAndFound.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Report a lost or found item
// @route POST /api/lostfound
export const reportLostFound = async (req, res) => {
  try {
    const { type, item, where, when, by, contactInfo, imageUrl } = req.body;

    const entry = await LostAndFound.create({
      type,
      item,
      where,
      when,
      by: by || (req.user ? req.user.name : "Anonymous"),
      reporter: req.user ? req.user.id : null,
      contactInfo: contactInfo || "",
      imageUrl: imageUrl || "",
      status: "Open",
    });

    res.status(201).json({ success: true, message: "Report submitted", data: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update status (e.g. mark resolved / claimed)
// @route PUT /api/lostfound/:id/status
export const updateLostFoundStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const entry = await LostAndFound.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ success: false, message: "Item not found" });
    }

    entry.status = status || "Resolved";
    await entry.save();

    res.status(200).json({ success: true, message: "Status updated", data: entry });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
