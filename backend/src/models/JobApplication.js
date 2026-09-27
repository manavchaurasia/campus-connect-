import mongoose from "mongoose";

const jobApplicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studentName: {
      type: String,
      required: true,
    },
    studentRoll: {
      type: String,
      required: true,
    },
    studentDept: {
      type: String,
      required: true,
    },
    resumeUrl: {
      type: String,
      default: "",
    },
    cgpa: {
      type: Number,
    },
    status: {
      type: String,
      enum: ["Applied", "Shortlisted", "Round 2", "Interview", "Selected", "Rejected"],
      default: "Applied",
    },
    remarks: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

jobApplicationSchema.index({ job: 1, student: 1 }, { unique: true });

const JobApplication = mongoose.model("JobApplication", jobApplicationSchema);

export default JobApplication;
