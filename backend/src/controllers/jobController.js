import Job from "../models/Job.js";
import JobApplication from "../models/JobApplication.js";

// @desc Get all jobs/drives
// @route GET /api/jobs
export const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ status: "active" }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: jobs.length, data: jobs });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create a job drive (Placement Cell / Admin)
// @route POST /api/jobs
export const createJob = async (req, res) => {
  try {
    const { company, role, ctc, type, deadline, location, description, eligibility } = req.body;

    const job = await Job.create({
      company,
      role,
      ctc,
      type: type || "Full-time",
      deadline,
      location: location || "On-Campus / Hybrid",
      description: description || "",
      eligibility: eligibility || {},
      postedBy: req.user.id,
    });

    res.status(201).json({ success: true, message: "Job drive posted successfully", data: job });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Apply for a job
// @route POST /api/jobs/:id/apply
export const applyForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job drive not found" });
    }

    const alreadyApplied = await JobApplication.findOne({
      job: req.params.id,
      student: req.user.id,
    });

    if (alreadyApplied) {
      return res.status(400).json({ success: false, message: "Already applied for this drive" });
    }

    const { resumeUrl, cgpa } = req.body;

    const application = await JobApplication.create({
      job: req.params.id,
      student: req.user.id,
      studentName: req.user.name,
      studentRoll: req.user.roll || "N/A",
      studentDept: req.user.dept || "N/A",
      resumeUrl: resumeUrl || "",
      cgpa: cgpa || 0,
      status: "Applied",
    });

    job.applicantsCount = (job.applicantsCount || 0) + 1;
    await job.save();

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      data: application,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get student's submitted applications
// @route GET /api/jobs/my-applications
export const getMyApplications = async (req, res) => {
  try {
    const applications = await JobApplication.find({ student: req.user.id }).populate("job");
    res.status(200).json({ success: true, count: applications.length, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
