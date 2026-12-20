import mongoose from "mongoose";

const marketItemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    price: {
      type: String,
      required: true,
    },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    sellerName: {
      type: String,
      required: true,
    },
    sellerEmail: {
      type: String,
      required: true,
    },
    cond: {
      type: String,
      enum: ["Like New", "Like new", "Good", "Fair", "Heavily used"],
      default: "Good",
    },
    cat: {
      type: String,
      enum: ["Books", "Stationery", "Electronics", "Hostel", "Apparel", "Other"],
      required: true,
      index: true,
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
    isSold: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

marketItemSchema.index({ createdAt: -1 });

const MarketItem = mongoose.model("MarketItem", marketItemSchema);

export default MarketItem;
