import mongoose from "mongoose";

const downloadschema = mongoose.Schema(
  {
    downloader: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    videoid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "videofiles",
      required: true,
    },
    downloadedAt: { type: Date, default: Date.now },
    userPlan: {
      type: String,
      enum: ["free", "bronze", "silver", "gold"],
      default: "free",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("download", downloadschema);
