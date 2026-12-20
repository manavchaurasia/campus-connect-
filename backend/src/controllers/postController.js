import Post from "../models/Post.js";
import Notification from "../models/Notification.js";
import { safeDestroyCloudinaryAsset } from "./uploadController.js";

// @desc Get all posts (paginated, filtered, populated with live author profilePicture)
// @route GET /api/posts
export const getPosts = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.tag && req.query.tag !== "All") {
      filter.tag = req.query.tag;
    }
    if (req.query.role && req.query.role !== "all") {
      filter.role = req.query.role;
    }
    if (req.query.author) {
      filter.author = req.query.author;
    }
    if (req.query.saved === "true" && req.user) {
      filter.savedBy = req.user._id;
    }
    if (req.query.q) {
      const q = String(req.query.q).trim();
      filter.$or = [
        { text: { $regex: q, $options: "i" } },
        { authorName: { $regex: q, $options: "i" } },
      ];
    }

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .populate("author", "name email role dept profilePicture verified")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Post.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: posts.length,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: posts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create a post
// @route POST /api/posts
export const createPost = async (req, res, next) => {
  try {
    const {
      text,
      tag,
      images,
      attachments,
      refCode,
      priority,
      company,
      ctc,
      driveRole,
      eventDate,
      venue,
      stack,
    } = req.body;

    if (!text || !String(text).trim()) {
      return res.status(400).json({
        success: false,
        message: "Post content text is required.",
      });
    }

    const normalizedImages = Array.isArray(images)
      ? images
          .filter((img) => img && img.url)
          .map((img) => ({
            url: img.url,
            publicId: img.publicId || "",
            width: img.width || 0,
            height: img.height || 0,
            format: img.format || "",
          }))
      : [];

    const post = await Post.create({
      author: req.user._id,
      authorName: req.user.name,
      authorEmail: req.user.email,
      role: req.user.role,
      dept: req.user.dept || "",
      text: String(text).trim(),
      tag: tag || "General",
      images: normalizedImages,
      attachments: Array.isArray(attachments)
        ? attachments
        : normalizedImages.map((i) => i.url),
      refCode: refCode || "",
      priority: priority || "",
      company: company || "",
      ctc: ctc || "",
      driveRole: driveRole || "",
      eventDate: eventDate || "",
      venue: venue || "",
      stack: Array.isArray(stack) ? stack : [],
    });

    const populated = await Post.findById(post._id).populate(
      "author",
      "name email role dept profilePicture verified"
    );

    res.status(201).json({
      success: true,
      message: "Post created successfully",
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Like / Unlike a post
// @route PUT /api/posts/:id/like
export const toggleLikePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const userId = req.user._id.toString();
    const isLiked = post.likes.some((id) => id.toString() === userId);

    if (isLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== userId);
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.status(200).json({ success: true, likes: post.likes });
  } catch (error) {
    next(error);
  }
};

// @desc Save / Unsave (Bookmark) a post
// @route PUT /api/posts/:id/save
export const toggleSavePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const userId = req.user._id.toString();
    const isSaved = post.savedBy.some((id) => id.toString() === userId);

    if (isSaved) {
      post.savedBy = post.savedBy.filter((id) => id.toString() !== userId);
    } else {
      post.savedBy.push(req.user._id);
    }

    await post.save();
    res.status(200).json({ success: true, savedBy: post.savedBy, saved: !isSaved });
  } catch (error) {
    next(error);
  }
};

// @desc Add comment to a post
// @route POST /api/posts/:id/comments
export const addComment = async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !String(text).trim()) {
      return res.status(400).json({ success: false, message: "Comment text is required" });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    post.comments.push({
      user: req.user._id,
      userName: req.user.name,
      userRole: req.user.role,
      text: String(text).trim(),
    });

    await post.save();
    if (post.author.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.author,
        text: `${req.user.name} commented on your post: "${String(text).trim().slice(0, 60)}"`,
        type: req.user.role === "faculty" ? "faculty" : "system",
        link: "home",
        unread: true,
      });
    }
    res.status(201).json({ success: true, comments: post.comments });
  } catch (error) {
    next(error);
  }
};

// @desc Update a post (author or admin)
// @route PUT /api/posts/:id
export const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    if (post.author.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to edit this post" });
    }

    const { text, tag, images } = req.body;
    if (typeof text === "string" && text.trim()) post.text = text.trim();
    if (tag) post.tag = tag;

    if (Array.isArray(images)) {
      const nextIds = new Set(images.map((i) => i.publicId).filter(Boolean));
      for (const oldImg of post.images || []) {
        if (oldImg.publicId && !nextIds.has(oldImg.publicId)) {
          await safeDestroyCloudinaryAsset(oldImg.publicId);
        }
      }
      post.images = images
        .filter((i) => i && i.url)
        .map((i) => ({
          url: i.url,
          publicId: i.publicId || "",
          width: i.width || 0,
          height: i.height || 0,
          format: i.format || "",
        }));
      post.attachments = post.images.map((i) => i.url);
    }

    await post.save();
    const populated = await Post.findById(post._id).populate(
      "author",
      "name email role dept profilePicture verified"
    );

    res.status(200).json({ success: true, message: "Post updated", data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc Delete a post and clean up uploaded images
// @route DELETE /api/posts/:id
export const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    if (post.author.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to delete this post" });
    }

    for (const img of post.images || []) {
      if (img.publicId) {
        await safeDestroyCloudinaryAsset(img.publicId);
      }
    }

    await post.deleteOne();
    res.status(200).json({ success: true, message: "Post deleted" });
  } catch (error) {
    next(error);
  }
};
