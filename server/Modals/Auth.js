import mongoose from "mongoose";
const userschema = mongoose.Schema({
  email: { type: String, required: true },
  name: { type: String },
  channelname: { type: String },
  description: { type: String },
  image: { type: String },
  joinedon: { type: Date, default: Date.now },
  plan: {
    type: String,
    enum: ["free", "bronze", "silver", "gold"],
    default: "free",
  },
  planUpdatedAt: { type: Date },
  theme: { type: String, enum: ["light", "dark"] },
  knownLocations: [
    {
      deviceId: String,
      city: String,
      state: String,
      lastLogin: { type: Date, default: Date.now },
    },
  ],
  otp: { type: String },
  otpExpiry: { type: Date },
});

export default mongoose.model("user", userschema);

