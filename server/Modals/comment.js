import mongoose from "mongoose";
const commentschema = mongoose.Schema(
  {
    userid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    videoid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "videofiles",
      required: true,
    },
    commentbody: { type: String },
    usercommented: { type: String },
    commentedon: { type: Date, default: Date.now },
    language: { type: String, default: "en" },
    location: { type: String },
    showLocation: { type: Boolean, default: false },
    likes: { type: Number, default: 0 },
    dislikes: { type: Number, default: 0 },
    reports: { type: Number, default: 0 },
    likedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
    dislikedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
    reportedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "user" }],
    status: { type: String, enum: ['active', 'flagged_for_review', 'deleted'], default: 'active' },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("comment", commentschema);
