import mongoose from "mongoose";
import users from "../Modals/Auth.js";
import { sendOtpEmail } from "../utils/sendEmail.js";

export const login = async (req, res) => {
  const { email, name, image, deviceId, city, state } = req.body;

  try {
    let user = await users.findOne({ email });
    const locationObj = { deviceId, city, state, lastLogin: new Date() };

    if (!user) {
      user = await users.create({
        email,
        name,
        image,
        knownLocations: deviceId ? [locationObj] : [],
      });
      return res.status(201).json({ result: user });
    }

    // Check if device/location is known
    const isKnown = user.knownLocations.some(
      (loc) => loc.deviceId === deviceId || (loc.city === city && loc.state === state)
    );

    if (!isKnown && deviceId) {
      // Generate OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

      user.otp = otp;
      user.otpExpiry = otpExpiry;
      await user.save();

      await sendOtpEmail(user.email, otp);

      return res.status(200).json({
        requiresOtp: true,
        message: "OTP sent to registered email for new device verification.",
      });
    }

    // If known, update last login and return user
    if (deviceId) {
       const existingLocIndex = user.knownLocations.findIndex(loc => loc.deviceId === deviceId);
       if (existingLocIndex >= 0) {
           user.knownLocations[existingLocIndex].lastLogin = new Date();
       } else {
           user.knownLocations.push(locationObj);
       }
       await user.save();
    }

    return res.status(200).json({ result: user });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
export const updateprofile = async (req, res) => {
  const { id: _id } = req.params;
  const { channelname, description } = req.body;
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(500).json({ message: "User unavailable..." });
  }
  try {
    const updatedata = await users.findByIdAndUpdate(
      _id,
      {
        $set: {
          channelname: channelname,
          description: description,
        },
      },
      { new: true }
    );
    return res.status(201).json(updatedata);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const verifyOtp = async (req, res) => {
  const { email, otp, deviceId, city, state } = req.body;
  try {
    const user = await users.findOne({ email });
    if (!user) return res.status(404).json({ message: "User not found" });

    if (user.otp !== otp || new Date(user.otpExpiry) < new Date()) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    // Clear OTP and save device
    user.otp = undefined;
    user.otpExpiry = undefined;
    
    if (deviceId) {
      user.knownLocations.push({ deviceId, city, state, lastLogin: new Date() });
    }
    await user.save();

    res.status(200).json({ result: user, message: "Login successful" });
  } catch (error) {
    console.error("OTP Verification Error:", error);
    res.status(500).json({ message: "Something went wrong" });
  }
};

export const updateTheme = async (req, res) => {
  const { id: _id } = req.params;
  const { theme } = req.body;
  
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).send("User unavailable...");
  }
  
  try {
    const updatedUser = await users.findByIdAndUpdate(
      _id,
      { $set: { theme } },
      { new: true }
    );
    res.status(200).json(updatedUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
