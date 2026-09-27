import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";

// @desc Get all events
// @route GET /api/events
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create an event
// @route POST /api/events
export const createEvent = async (req, res) => {
  try {
    const { title, host, date, time, venue, cap, fee, desc, tags, bannerUrl } = req.body;

    const event = await Event.create({
      title,
      host: host || req.user.name,
      organizer: req.user.id,
      date,
      time,
      venue,
      cap: cap || 100,
      fee: fee || "Free",
      desc,
      tags: tags || [],
      bannerUrl: bannerUrl || "",
    });

    res.status(201).json({ success: true, message: "Event created successfully", data: event });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Register for an event
// @route POST /api/events/:id/register
export const registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ success: false, message: "Event not found" });
    }

    const alreadyRegistered = await EventRegistration.findOne({
      event: req.params.id,
      user: req.user.id,
    });

    if (alreadyRegistered) {
      return res.status(400).json({ success: false, message: "Already registered for this event" });
    }

    const { teamName, teamMembers } = req.body;

    const registration = await EventRegistration.create({
      event: req.params.id,
      user: req.user.id,
      teamName: teamName || "",
      teamMembers: teamMembers || [],
    });

    event.registeredCount = (event.registeredCount || 0) + 1;
    await event.save();

    res.status(201).json({
      success: true,
      message: "Successfully registered for the event",
      data: registration,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get logged in user's registered events
// @route GET /api/events/my-registrations
export const getMyRegistrations = async (req, res) => {
  try {
    const registrations = await EventRegistration.find({ user: req.user.id }).populate("event");
    res.status(200).json({ success: true, count: registrations.length, data: registrations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
