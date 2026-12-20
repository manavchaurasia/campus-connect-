import mongoose from "mongoose";

const lostAndFoundSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      default: "",
    },
    type: {
      type: String,
      enum: ["Lost", "Found"],
      required: true,
      index: true,
    },
    item: {
      type: String,
      required: true,
      trim: true,
    },
    where: {
      type: String,
      required: true,
      trim: true,
    },
    when: {
      type: String,
      required: true,
    },
    by: {
      type: String,
      required: true,
    },
    reporter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    contactInfo: {
      type: String,
      default: "",
    },
    desc: {
      type: String,
      default: "",
    },
    imageUrl: {
      type: String,
      default: null,
    },
    imagePublicId: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["Open", "Resolved", "Claimed"],
      default: "Open",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

lostAndFoundSchema.index({ createdAt: -1 });

const LostAndFound = mongoose.model("LostAndFound", lostAndFoundSchema);

export default LostAndFound;
