import Project from "../models/Project.js";

// @desc Get all collaboration projects
// @route GET /api/projects
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find().populate("owner", "name email dept").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: projects.length, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Create a project finder
// @route POST /api/projects
export const createProject = async (req, res) => {
  try {
    const { title, desc, need, seats, githubUrl } = req.body;

    const project = await Project.create({
      title,
      desc,
      need: need || [],
      seats: seats || 4,
      owner: req.user.id,
      ownerName: req.user.name,
      members: [req.user.id],
      githubUrl: githubUrl || "",
    });

    res.status(201).json({ success: true, message: "Project created successfully", data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Join / Request to join a project
// @route POST /api/projects/:id/join
export const joinProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, message: "Project not found" });
    }

    const userId = req.user.id;
    if (project.joinedBy.includes(userId) || project.members.includes(userId)) {
      return res.status(400).json({ success: false, message: "Already joined or requested" });
    }

    project.joinedBy.push(userId);
    await project.save();

    res.status(200).json({ success: true, message: "Join request recorded", data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
