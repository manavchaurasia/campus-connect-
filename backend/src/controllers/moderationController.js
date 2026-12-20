import ModerationReport from "../models/ModerationReport.js";

// @desc Get all moderation reports (Admin)
// @route GET /api/moderation
export const getModerationReports = async (req, res, next) => {
  try {
    const reports = await ModerationReport.find()
      .populate("reportedBy", "name email role")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: reports.length, data: reports });
  } catch (error) {
    next(error);
  }
};

// @desc Submit a report
// @route POST /api/moderation
export const submitReport = async (req, res, next) => {
  try {
    const { targetType, targetId, text } = req.body;
    if (!targetType || !targetId || !text) {
      return res.status(400).json({
        success: false,
        message: "targetType, targetId, and reason text are required.",
      });
    }

    const report = await ModerationReport.create({
      targetType,
      targetId,
      reportedBy: req.user._id,
      reporterName: req.user.name,
      text: String(text).trim(),
      status: "pending",
    });

    res.status(201).json({
      success: true,
      message: "Report submitted to admin moderation queue",
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update report status (Admin)
// @route PUT /api/moderation/:id
export const updateReportStatus = async (req, res, next) => {
  try {
    const { status, actionTaken } = req.body;
    const report = await ModerationReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    if (status) report.status = status;
    if (actionTaken !== undefined) report.actionTaken = actionTaken;
    report.reviewedBy = req.user._id;
    await report.save();

    res.status(200).json({ success: true, message: "Report updated", data: report });
  } catch (error) {
    next(error);
  }
};
