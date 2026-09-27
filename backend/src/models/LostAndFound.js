import mongoose from "mongoose";

const lostAndFoundSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Lost", "Found"],
      required: true,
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
    },
    contactInfo: {
      type: String,
      default: "",
    },
    imageUrl: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Open", "Resolved", "Claimed"],
      default: "Open",
    },
  },
  {
    timestamps: true,
  }
);

const LostAndFound = mongoose.model("LostAndFound", lostAndFoundSchema);

export default LostAndFound;
