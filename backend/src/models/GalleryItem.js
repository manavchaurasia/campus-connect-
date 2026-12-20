import mongoose from "mongoose";

const galleryItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    caption: {
      type: String,
      default: "",
      trim: true,
    },
    category: {
      type: String,
      enum: ["Campus Life", "Events", "Labs & Projects", "Clubs", "Sports", "Achievements"],
      default: "Campus Life",
      index: true,
    },
    imageUrl: {
      type: String,
      required: true,
    },
    imagePublicId: {
      type: String,
      required: true,
    },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    format: { type: String, default: "" },
    bytes: { type: Number, default: 0 },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    uploaderName: {
      type: String,
      required: true,
    },
    uploaderRole: {
      type: String,
      default: "student",
    },
    uploaderDept: {
      type: String,
      default: "",
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true }
);

galleryItemSchema.index({ createdAt: -1 });

const GalleryItem = mongoose.model("GalleryItem", galleryItemSchema);

export default GalleryItem;
