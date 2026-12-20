import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import User from "../models/User.js";

// @desc Get all conversations for logged in user
// @route GET /api/messages/threads
export const getThreads = async (req, res, next) => {
  try {
    const threads = await Conversation.find({ participants: req.user._id })
      .populate("participants", "name email role dept profilePicture")
      .sort({ lastMessageAt: -1 });

    res.status(200).json({
      success: true,
      count: threads.length,
      data: threads,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Start or retrieve a 1-on-1 conversation
// @route POST /api/messages/threads
export const startOrGetThread = async (req, res, next) => {
  try {
    const { recipientId } = req.body;
    if (!recipientId) {
      return res.status(400).json({ success: false, message: "recipientId is required" });
    }
    if (recipientId.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: "Cannot start conversation with yourself" });
    }

    const recipient = await User.findById(recipientId).select("_id name");
    if (!recipient) {
      return res.status(404).json({ success: false, message: "Recipient not found" });
    }

    let thread = await Conversation.findOne({
      participants: { $all: [req.user._id, recipient._id], $size: 2 },
    }).populate("participants", "name email role dept profilePicture");

    if (!thread) {
      thread = await Conversation.create({
        participants: [req.user._id, recipient._id],
        lastMessage: "",
        lastMessageAt: new Date(),
      });
      thread = await Conversation.findById(thread._id).populate(
        "participants",
        "name email role dept profilePicture"
      );
    }

    res.status(200).json({ success: true, data: thread });
  } catch (error) {
    next(error);
  }
};

// @desc Get messages inside a conversation
// @route GET /api/messages/threads/:threadId
export const getThreadMessages = async (req, res, next) => {
  try {
    const thread = await Conversation.findById(req.params.threadId);
    if (!thread) {
      return res.status(404).json({ success: false, message: "Conversation not found" });
    }
    if (!thread.participants.some((p) => p.toString() === req.user._id.toString())) {
      return res.status(403).json({ success: false, message: "Not authorized to view this conversation" });
    }

    const messages = await Message.find({ conversationId: thread._id }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, count: messages.length, data: messages });
  } catch (error) {
    next(error);
  }
};

// @desc Send a message in a conversation
// @route POST /api/messages/threads/:threadId
export const sendMessage = async (req, res, next) => {
  try {
    const { text, imageUrl, imagePublicId } = req.body;
    if (!text && !imageUrl) {
      return res.status(400).json({ success: false, message: "Message text or image is required" });
    }

    const thread = await Conversation.findById(req.params.threadId);
    if (!thread) {
      return res.status(404).json({ success: false, message: "Conversation not found" });
    }
    if (!thread.participants.some((p) => p.toString() === req.user._id.toString())) {
      return res.status(403).json({ success: false, message: "Not authorized in this conversation" });
    }

    const message = await Message.create({
      conversationId: thread._id,
      sender: req.user._id,
      senderName: req.user.name,
      text: text ? String(text).trim() : "Sent an image",
      imageUrl: imageUrl || null,
      imagePublicId: imagePublicId || null,
      readBy: [req.user._id],
    });

    thread.lastMessage = message.text;
    thread.lastMessageAt = new Date();
    await thread.save();

    // Notify other participants
    const others = thread.participants.filter((p) => p.toString() !== req.user._id.toString());
    if (others.length) {
      await Notification.insertMany(
        others.map((recipientId) => ({
          recipient: recipientId,
          text: `New message from ${req.user.name}: "${message.text.slice(0, 60)}"`,
          type: "chat",
          link: "messages",
          unread: true,
        }))
      );
    }

    res.status(201).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};
