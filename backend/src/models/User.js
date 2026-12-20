import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    notifEvents: { type: Boolean, default: true },
    notifPlacement: { type: Boolean, default: true },
    notifFaculty: { type: Boolean, default: true },
    notifDM: { type: Boolean, default: true },
    notifMarket: { type: Boolean, default: true },
    privPortfolio: { type: Boolean, default: true },
    privEmail: { type: Boolean, default: false },
    privClubDM: { type: Boolean, default: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
    role: {
      type: String,
      enum: ["student", "faculty", "club", "placement", "admin"],
      default: "student",
      index: true,
    },
    roll: {
      type: String,
      trim: true,
    },
    dept: {
      type: String,
      default: "",
      trim: true,
      index: true,
    },
    college: {
      type: String,
      default: "Thakur College of Science and Commerce",
      trim: true,
    },
    bio: {
      type: String,
      default: "",
      trim: true,
    },
    skills: [
      {
        type: String,
        trim: true,
      },
    ],
    profilePicture: {
      type: String,
      default: null,
    },
    profilePicturePublicId: {
      type: String,
      default: null,
    },
    coverImage: {
      type: String,
      default: null,
    },
    coverImagePublicId: {
      type: String,
      default: null,
    },
    status: {
      type: String,
      enum: ["active", "flagged", "suspended", "pending"],
      default: "active",
      index: true,
    },
    verified: {
      type: Boolean,
      default: true,
    },
    isSeedTestUser: {
      type: Boolean,
      default: false,
      index: true,
    },
    seedBatch: {
      type: String,
      default: null,
    },
    settings: {
      type: settingsSchema,
      default: () => ({}),
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ roll: 1 }, { unique: true, sparse: true });
userSchema.index({ role: 1, status: 1 });
userSchema.index({ skills: 1 });

const User = mongoose.model("User", userSchema);

export default User;
