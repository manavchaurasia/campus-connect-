import Post from "../models/Post.js";

// @desc Get all posts
// @route GET /api/posts
export const getPosts = async (req, res) => {
  try {
    const posts = await Post.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: posts.length, data: posts });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create a post
// @route POST /api/posts
export const createPost = async (req, res) => {
  try {
    const { text, tag, attachments } = req.body;

    const post = await Post.create({
      author: req.user.id,
      authorName: req.user.name,
      authorEmail: req.user.email,
      role: req.user.role,
      dept: req.user.dept || "",
      text,
      tag: tag || "General",
      attachments: attachments || [],
    });

    res.status(201).json({ success: true, message: "Post created successfully", data: post });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Like / Unlike a post
// @route PUT /api/posts/:id/like
export const toggleLikePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const userId = req.user.id;
    const isLiked = post.likes.includes(userId);

    if (isLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== userId.toString());
    } else {
      post.likes.push(userId);
    }

    await post.save();
    res.status(200).json({ success: true, likes: post.likes });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Add comment to a post
// @route POST /api/posts/:id/comments
export const addComment = async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    post.comments.push({
      user: req.user.id,
      userName: req.user.name,
      userRole: req.user.role,
      text,
    });

    await post.save();
    res.status(201).json({ success: true, comments: post.comments });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Delete a post
// @route DELETE /api/posts/:id
export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    // Only author or admin can delete
    if (post.author.toString() !== req.user.id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to delete this post" });
    }

    await post.deleteOne();
    res.status(200).json({ success: true, message: "Post deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
