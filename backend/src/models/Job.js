import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    ctc: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["Full-time", "Internship", "Internship+PPO", "Part-time"],
      default: "Full-time",
    },
    deadline: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      default: "On-Campus / Hybrid",
    },
    description: {
      type: String,
      default: "",
    },
    criteria: {
      type: String,
      default: "",
    },
    eligibility: {
      minCgpa: {
        type: Number,
        default: 0,
      },
      allowedDepts: [{ type: String }],
      backlogsAllowed: {
        type: Boolean,
        default: false,
      },
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    applicantsCount: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["active", "closed", "draft"],
      default: "active",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ createdAt: -1 });

const Job = mongoose.model("Job", jobSchema);

export default Job;
