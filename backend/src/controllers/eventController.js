import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";
import { safeDestroyCloudinaryAsset } from "./uploadController.js";

// @desc Get all events (paginated & filterable)
// @route GET /api/events
export const getEvents = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.tag && req.query.tag !== "All") {
      filter.tags = { $regex: `^${String(req.query.tag).trim()}$`, $options: "i" };
    }
    if (req.query.q) {
      const q = String(req.query.q).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { host: { $regex: q, $options: "i" } },
        { venue: { $regex: q, $options: "i" } },
      ];
    }

    const [events, total] = await Promise.all([
      Event.find(filter)
        .populate("organizer", "name email role dept profilePicture")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Event.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: events.length,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create an event (Club, Faculty, Placement, Admin)
// @route POST /api/events
export const createEvent = async (req, res, next) => {
  try {
    const { title, host, date, time, venue, cap, fee, desc, tags, bannerUrl, bannerPublicId } = req.body;

    if (!title || !date || !time || !venue || !desc) {
      return res.status(400).json({
        success: false,
        message: "Title, date, time, venue, and description are required.",
      });
    }

    const event = await Event.create({
      title: String(title).trim(),
      host: host ? String(host).trim() : req.user.name,
      organizer: req.user._id,
      date: String(date).trim(),
      time: String(time).trim(),
      venue: String(venue).trim(),
      cap: Math.max(1, Number(cap) || 100),
      fee: fee ? String(fee).trim() : "Free",
      desc: String(desc).trim(),
      tags: Array.isArray(tags) ? tags : [],
      bannerUrl: bannerUrl || null,
      bannerPublicId: bannerPublicId || null,
    });

    const populated = await Event.findById(event._id).populate(
      "organizer",
      "name email role dept profilePicture"
    );

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update event (organizer or admin)
// @route PUT /api/events/:id
export const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to update this event" });
    }

    const { title, host, date, time, venue, cap, fee, desc, tags, bannerUrl, bannerPublicId } = req.body;
    if (title) event.title = String(title).trim();
    if (host) event.host = String(host).trim();
    if (date) event.date = String(date).trim();
    if (time) event.time = String(time).trim();
    if (venue) event.venue = String(venue).trim();
    if (cap) event.cap = Math.max(1, Number(cap));
    if (fee !== undefined) event.fee = String(fee).trim();
    if (desc) event.desc = String(desc).trim();
    if (Array.isArray(tags)) event.tags = tags;

    if (bannerUrl !== undefined) {
      if (event.bannerPublicId && event.bannerPublicId !== (bannerPublicId || null)) {
        await safeDestroyCloudinaryAsset(event.bannerPublicId);
      }
      event.bannerUrl = bannerUrl || null;
      event.bannerPublicId = bannerPublicId || null;
    }

    await event.save();
    res.status(200).json({ success: true, message: "Event updated", data: event });
  } catch (error) {
    next(error);
  }
};

// @desc Delete event (organizer or admin)
// @route DELETE /api/events/:id
export const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (event.organizer.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to delete this event" });
    }

    if (event.bannerPublicId) {
      await safeDestroyCloudinaryAsset(event.bannerPublicId);
    }

    await EventRegistration.deleteMany({ event: event._id });
    await event.deleteOne();

    res.status(200).json({ success: true, message: "Event deleted" });
  } catch (error) {
    next(error);
  }
};

// @desc Register for an event
// @route POST /api/events/:id/register
export const registerForEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    if (event.registeredCount >= event.cap) {
      return res.status(400).json({ success: false, message: "Event capacity reached" });
    }

    const alreadyRegistered = await EventRegistration.findOne({
      event: req.params.id,
      user: req.user._id,
    });

    if (alreadyRegistered) {
      return res.status(400).json({ success: false, message: "Already registered for this event" });
    }

    const { teamName, teamMembers } = req.body;

    const registration = await EventRegistration.create({
      event: req.params.id,
      user: req.user._id,
      teamName: teamName || "",
      teamMembers: teamMembers || [],
    });

    event.registeredCount = (event.registeredCount || 0) + 1;
    await event.save();

    res.status(201).json({
      success: true,
      message: "Successfully registered for the event",
      data: registration,
      registeredCount: event.registeredCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Cancel registration for an event
// @route DELETE /api/events/:id/register
export const cancelEventRegistration = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    const existing = await EventRegistration.findOneAndDelete({
      event: req.params.id,
      user: req.user._id,
    });

    if (!existing) {
      return res.status(404).json({ success: false, message: "Registration not found" });
    }

    event.registeredCount = Math.max(0, (event.registeredCount || 1) - 1);
    await event.save();

    res.status(200).json({
      success: true,
      message: "Registration cancelled",
      registeredCount: event.registeredCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get logged in user's registered events
// @route GET /api/events/my-registrations
export const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await EventRegistration.find({ user: req.user._id }).populate("event");
    res.status(200).json({
      success: true,
      count: registrations.length,
      data: registrations,
    });
  } catch (error) {
    next(error);
  }
};
