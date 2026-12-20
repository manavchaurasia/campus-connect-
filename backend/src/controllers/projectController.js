import Project from "../models/Project.js";
import Notification from "../models/Notification.js";
import { safeDestroyCloudinaryAsset } from "./uploadController.js";

// @desc Get all collaboration projects (paginated & searchable)
// @route GET /api/projects
export const getProjects = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 24));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.owner) {
      filter.owner = req.query.owner;
    }
    if (req.query.q) {
      const q = String(req.query.q).trim();
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { desc: { $regex: q, $options: "i" } },
        { need: { $regex: q, $options: "i" } },
      ];
    }

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate("owner", "name email dept role profilePicture")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Project.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      count: projects.length,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      data: projects,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Create a project
// @route POST /api/projects
export const createProject = async (req, res, next) => {
  try {
    const { title, desc, need, seats, githubUrl, coverImage, coverImagePublicId } = req.body;

    if (!title || !desc) {
      return res.status(400).json({
        success: false,
        message: "Project title and description are required.",
      });
    }

    const project = await Project.create({
      title: String(title).trim(),
      desc: String(desc).trim(),
      need: Array.isArray(need) ? need : [],
      seats: Math.max(1, Number(seats) || 4),
      owner: req.user._id,
      ownerName: req.user.name,
      members: [req.user._id],
      githubUrl: githubUrl || "",
      coverImage: coverImage || null,
      coverImagePublicId: coverImagePublicId || null,
    });

    const populated = await Project.findById(project._id).populate(
      "owner",
      "name email dept role profilePicture"
    );

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: populated,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Join a project team
// @route POST /api/projects/:id/join
export const joinProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const userId = req.user._id.toString();
    if (
      project.joinedBy.some((id) => id.toString() === userId) ||
      project.members.some((id) => id.toString() === userId)
    ) {
      return res.status(400).json({ success: false, message: "Already joined or requested" });
    }

    if (project.members.length + project.joinedBy.length >= project.seats) {
      return res.status(400).json({ success: false, message: "Project team seats are full" });
    }

    project.joinedBy.push(req.user._id);
    await project.save();

    if (project.owner.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: project.owner,
        text: `${req.user.name} joined your project team "${project.title}".`,
        type: "project",
        link: "projects",
        unread: true,
      });
    }

    res.status(200).json({
      success: true,
      message: "Joined project team",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Delete project (owner or admin)
// @route DELETE /api/projects/:id
export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }
    if (project.owner.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Not authorized to delete this project" });
    }

    if (project.coverImagePublicId) {
      await safeDestroyCloudinaryAsset(project.coverImagePublicId);
    }

    await project.deleteOne();
    res.status(200).json({ success: true, message: "Project deleted" });
  } catch (error) {
    next(error);
  }
};
