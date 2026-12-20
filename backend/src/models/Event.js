import mongoose from "mongoose";

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    host: {
      type: String,
      required: true,
      trim: true,
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    date: {
      type: String,
      required: true,
    },
    time: {
      type: String,
      required: true,
    },
    venue: {
      type: String,
      required: true,
    },
    cap: {
      type: Number,
      required: true,
      default: 100,
    },
    registeredCount: {
      type: Number,
      default: 0,
    },
    fee: {
      type: String,
      default: "Free",
    },
    desc: {
      type: String,
      required: true,
    },
    tags: [{ type: String }],
    bannerUrl: {
      type: String,
      default: null,
    },
    bannerPublicId: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed", "cancelled"],
      default: "upcoming",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ createdAt: -1 });

const Event = mongoose.model("Event", eventSchema);

export default Event;
