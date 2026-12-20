import User from "../models/User.js";
import Post from "../models/Post.js";
import Event from "../models/Event.js";
import EventRegistration from "../models/EventRegistration.js";
import Job from "../models/Job.js";
import JobApplication from "../models/JobApplication.js";
import Project from "../models/Project.js";
import MarketItem from "../models/MarketItem.js";
import LostAndFound from "../models/LostAndFound.js";
import GalleryItem from "../models/GalleryItem.js";
import ModerationReport from "../models/ModerationReport.js";

function parseCtcLpa(ctcStr) {
  if (!ctcStr || typeof ctcStr !== "string") return null;
  const match = ctcStr.match(/(\d+(?:\.\d+)?)\s*lpa/i);
  if (match) return parseFloat(match[1]);
  return null;
}

// @desc Compute real-time campus statistics strictly from MongoDB collections
// @route GET /api/dashboard/stats
export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      roleCounts,
      totalUsers,
      totalPosts,
      totalEvents,
      activeJobs,
      totalApplications,
      selectedApplications,
      totalProjects,
      openMarketItems,
      openLostFound,
      totalGalleryItems,
      pendingReports,
      totalEventRegistrations,
      allJobs,
    ] = await Promise.all([
      User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
      User.countDocuments(),
      Post.countDocuments(),
      Event.countDocuments(),
      Job.countDocuments({ status: "active" }),
      JobApplication.countDocuments(),
      JobApplication.countDocuments({ status: "Selected" }),
      Project.countDocuments(),
      MarketItem.countDocuments({ isSold: false }),
      LostAndFound.countDocuments({ status: "Open" }),
      GalleryItem.countDocuments(),
      ModerationReport.countDocuments({ status: "pending" }),
      EventRegistration.countDocuments({ status: "confirmed" }),
      Job.find({ status: "active" }).select("ctc type applicantsCount"),
    ]);

    const roles = { student: 0, faculty: 0, club: 0, placement: 0, admin: 0 };
    for (const r of roleCounts) {
      if (r._id in roles) roles[r._id] = r.count;
    }

    const ctcValues = allJobs.map((j) => parseCtcLpa(j.ctc)).filter((v) => v !== null);
    const peakCtc = ctcValues.length ? Math.max(...ctcValues) : 0;
    const avgCtc = ctcValues.length
      ? Number((ctcValues.reduce((a, b) => a + b, 0) / ctcValues.length).toFixed(1))
      : 0;

    const totalJobApplicants = allJobs.reduce((acc, j) => acc + (j.applicantsCount || 0), 0);
    const placementEngagementRate =
      roles.student > 0 && selectedApplications > 0
        ? Math.min(100, Number(((selectedApplications / roles.student) * 100).toFixed(1)))
        : 0;

    res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          roles,
        },
        posts: totalPosts,
        events: totalEvents,
        eventRegistrations: totalEventRegistrations,
        jobs: {
          active: activeJobs,
          totalApplications,
          totalJobApplicants,
          selectedApplications,
          peakCtcLpa: peakCtc,
          avgCtcLpa: avgCtc,
          placementRate: placementEngagementRate,
        },
        projects: totalProjects,
        market: openMarketItems,
        lostFoundOpen: openLostFound,
        gallery: totalGalleryItems,
        pendingReports,
      },
    });
  } catch (error) {
    next(error);
  }
};
