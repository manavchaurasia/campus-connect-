import mongoose from "mongoose";

const moderationReportSchema = new mongoose.Schema(
  {
    targetType: {
      type: String,
      enum: ["post", "market_item", "user", "comment", "lost_found", "gallery"],
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reporterName: {
      type: String,
      default: "",
    },
    text: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "reviewed", "dismissed", "action_taken"],
      default: "pending",
      index: true,
    },
    actionTaken: {
      type: String,
      default: "",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

moderationReportSchema.index({ status: 1, createdAt: -1 });

const ModerationReport = mongoose.model("ModerationReport", moderationReportSchema);

export default ModerationReport;
