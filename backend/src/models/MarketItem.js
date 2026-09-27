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
      enum: ["Like new", "Good", "Fair", "Heavily used"],
      default: "Good",
    },
    cat: {
      type: String,
      enum: ["Books", "Stationery", "Electronics", "Hostel", "Other"],
      required: true,
    },
    desc: {
      type: String,
      default: "",
    },
    imageUrl: {
      type: String,
      default: "",
    },
    isSold: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const MarketItem = mongoose.model("MarketItem", marketItemSchema);

export default MarketItem;
