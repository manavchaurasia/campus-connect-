import ModerationReport from "../models/ModerationReport.js";

// @desc Get all moderation reports (Admin)
// @route GET /api/moderation
export const getModerationReports = async (req, res) => {
  try {
    const reports = await ModerationReport.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: reports.length, data: reports });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Submit a report
// @route POST /api/moderation
export const submitReport = async (req, res) => {
  try {
    const { targetType, targetId, text } = req.body;

    const report = await ModerationReport.create({
      targetType,
      targetId,
      reportedBy: req.user.id,
      reporterName: req.user.name,
      text,
      status: "pending",
    });

    res.status(201).json({ success: true, message: "Report submitted to admin queue", data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update report status
// @route PUT /api/moderation/:id
export const updateReportStatus = async (req, res) => {
  try {
    const { status, actionTaken } = req.body;
    const report = await ModerationReport.findById(req.params.id);
    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    report.status = status || report.status;
    report.actionTaken = actionTaken || report.actionTaken;
    report.reviewedBy = req.user.id;
    await report.save();

    res.status(200).json({ success: true, message: "Report updated", data: report });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
