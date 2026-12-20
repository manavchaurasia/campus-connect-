import User from "../models/User.js";
import Project from "../models/Project.js";
import Post from "../models/Post.js";
import Event from "../models/Event.js";

// @desc List campus users with search, role/skill filtering, and pagination
// @route GET /api/users
export const getUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.role && req.query.role !== "all") {
      filter.role = req.query.role;
    }
    if (req.query.dept) {
      filter.dept = { $regex: String(req.query.dept).trim(), $options: "i" };
    }
    if (req.query.status && req.query.status !== "all") {
      filter.status = req.query.status;
    }
    if (req.query.skill) {
      filter.skills = { $regex: String(req.query.skill).trim(), $options: "i" };
    }
    if (req.query.q) {
      const q = String(req.query.q).trim();
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
        { roll: { $regex: q, $options: "i" } },
        { dept: { $regex: q, $options: "i" } },
        { skills: { $regex: q, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1, _id: 1 })
        .skip(skip)
        .limit(limit),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: users.length,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

// @desc List campus clubs with real hosted event & post counts
// @route GET /api/users/clubs
export const getClubs = async (req, res, next) => {
  try {
    const clubs = await User.find({ role: "club" }).select("-password").sort({ name: 1 });
    const clubIds = clubs.map((c) => c._id);

    const [eventCounts, postCounts] = await Promise.all([
      Event.aggregate([
        { $match: { organizer: { $in: clubIds } } },
        { $group: { _id: "$organizer", count: { $sum: 1 } } },
      ]),
      Post.aggregate([
        { $match: { author: { $in: clubIds } } },
        { $group: { _id: "$author", count: { $sum: 1 } } },
      ]),
    ]);

    const eventMap = new Map(eventCounts.map((e) => [e._id.toString(), e.count]));
    const postMap = new Map(postCounts.map((p) => [p._id.toString(), p.count]));

    const enriched = clubs.map((c) => ({
      ...c.toObject(),
      eventsCount: eventMap.get(c._id.toString()) || 0,
      postsCount: postMap.get(c._id.toString()) || 0,
    }));

    res.status(200).json({
      success: true,
      count: enriched.length,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get single user profile with projects and post counts
// @route GET /api/users/:id
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const [projects, postsCount] = await Promise.all([
      Project.find({ $or: [{ owner: user._id }, { members: user._id }] }).sort({ createdAt: -1 }),
      Post.countDocuments({ author: user._id }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        user,
        projects,
        postsCount,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc Admin: update user account status or verification
// @route PATCH /api/users/:id/status
export const updateUserStatus = async (req, res, next) => {
  try {
    const { status, verified } = req.body;
    const user = await User.findById(req.params.id).select("-password");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (status && ["active", "flagged", "suspended", "pending"].includes(status)) {
      user.status = status;
    }
    if (typeof verified === "boolean") {
      user.verified = verified;
    }

    await user.save();
    res.status(200).json({
      success: true,
      message: `Updated ${user.name} status to ${user.status}`,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
