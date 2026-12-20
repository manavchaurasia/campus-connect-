import Job from "../models/Job.js";
import JobApplication from "../models/JobApplication.js";

// @desc Get all active jobs/drives
// @route GET /api/jobs
export const getJobs = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const skip = (page - 1) * limit;

    const filter = { status: req.query.status || "active" };
    if (req.query.q) {
      const q = String(req.query.q).trim();
      filter.$or = [
        { company: { $regex: q, $options: "i" } },
        { role: { $regex: q, $options: "i" } },
        { location: { $regex: q, $options: "i" } },
      ];
    }

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate("postedBy", "name email role")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Job.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create a job drive (Placement Cell / Admin)
// @route POST /api/jobs
export const createJob = async (req, res, next) => {
  try {
    const { company, role, ctc, type, deadline, location, description, criteria, eligibility } = req.body;

    if (!company || !role || !ctc || !deadline) {
      return res.status(400).json({
        success: false,
        message: "Company, role, CTC, and deadline are required.",
      });
    }

    const job = await Job.create({
      company: String(company).trim(),
      role: String(role).trim(),
      ctc: String(ctc).trim(),
      type: type || "Full-time",
      deadline: String(deadline).trim(),
      location: location || "On-Campus / Hybrid",
      description: description || "",
      criteria: criteria || "",
      eligibility: eligibility || {},
      postedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Job drive posted successfully",
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete a job drive (Placement Cell / Admin)
// @route DELETE /api/jobs/:id
export const deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job drive not found" });
    }
    if (job.postedBy.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to delete this drive" });
    }
    await JobApplication.deleteMany({ job: job._id });
    await job.deleteOne();
    res.status(200).json({ success: true, message: "Job drive removed" });
  } catch (error) {
    next(error);
  }
};

// @desc Apply for a job
// @route POST /api/jobs/:id/apply
export const applyForJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job drive not found" });
    }

    const alreadyApplied = await JobApplication.findOne({
      job: req.params.id,
      student: req.user._id,
    });

    if (alreadyApplied) {
      return res.status(400).json({ success: false, message: "Already applied for this drive" });
    }

    const { resumeUrl, cgpa } = req.body;

    const application = await JobApplication.create({
      job: req.params.id,
      student: req.user._id,
      studentName: req.user.name,
      studentRoll: req.user.roll || "N/A",
      studentDept: req.user.dept || "N/A",
      resumeUrl: resumeUrl || "",
      cgpa: Number(cgpa) || 0,
      status: "Applied",
    });

    job.applicantsCount = (job.applicantsCount || 0) + 1;
    await job.save();

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: application,
      applicantsCount: job.applicantsCount,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get student's submitted applications
// @route GET /api/jobs/my-applications
export const getMyApplications = async (req, res, next) => {
  try {
    const applications = await JobApplication.find({ student: req.user._id }).populate("job");
    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications,
    });
  } catch (error) {
    next(error);
  }
};
