import download from "../Modals/download.js";
import users from "../Modals/Auth.js";
import video from "../Modals/video.js";

// Plan quotas: downloads allowed per day
const PLAN_LIMITS = {
  free: 1,
  bronze: 5,
  silver: 20,
  gold: Infinity,
};

/**
 * POST /download/:videoId
 * Body: { userId }
 *
 * Checks the user's plan and today's download count.
 * If within quota, records the download and returns the video filepath.
 * If over quota, returns 429 with limit/usage details.
 */
export const handledownload = async (req, res) => {
  const { userId } = req.body;
  const { videoId } = req.params;

  if (!userId) {
    return res
      .status(401)
      .json({ message: "You must be signed in to download videos." });
  }

  try {
    // Fetch user and their plan
    const user = await users.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const plan = user.plan || "free";
    const limit = PLAN_LIMITS[plan];

    // Count downloads made by this user today (UTC midnight to now)
    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const todayCount = await download.countDocuments({
      downloader: userId,
      downloadedAt: { $gte: todayStart },
    });

    if (limit !== Infinity && todayCount >= limit) {
      return res.status(429).json({
        message: `You've reached your daily download limit.`,
        plan,
        limit,
        used: todayCount,
        upgradeAvailable: plan !== "pro",
      });
    }

    // Verify the video exists
    const videoDoc = await video.findById(videoId);
    if (!videoDoc) {
      return res.status(404).json({ message: "Video not found." });
    }

    // Record the download
    await download.create({
      downloader: userId,
      videoid: videoId,
      downloadedAt: new Date(),
      userPlan: plan,
    });

    return res.status(200).json({
      success: true,
      filepath: videoDoc.filepath,
      videotitle: videoDoc.videotitle,
      plan,
      used: todayCount + 1,
      limit: limit === Infinity ? null : limit,
    });
  } catch (error) {
    console.error("Download error:", error);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

/**
 * GET /download/:userId
 * Returns all downloads for a user, populated with video details.
 */
export const getalldownloads = async (req, res) => {
  const { userId } = req.params;
  try {
    const downloads = await download
      .find({ downloader: userId })
      .sort({ downloadedAt: -1 })
      .populate({
        path: "videoid",
        model: "videofiles",
      })
      .exec();

    return res.status(200).json(downloads);
  } catch (error) {
    console.error("Get downloads error:", error);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

/**
 * GET /download/status/:userId
 * Returns today's download count and the user's plan/limit.
 */
export const getdownloadstatus = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await users.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const plan = user.plan || "free";
    const limit = PLAN_LIMITS[plan];

    const todayStart = new Date();
    todayStart.setUTCHours(0, 0, 0, 0);

    const todayCount = await download.countDocuments({
      downloader: userId,
      downloadedAt: { $gte: todayStart },
    });

    return res.status(200).json({
      plan,
      limit: limit === Infinity ? null : limit,
      used: todayCount,
      remaining: limit === Infinity ? null : Math.max(0, limit - todayCount),
    });
  } catch (error) {
    console.error("Download status error:", error);
    return res.status(500).json({ message: "Something went wrong." });
  }
};

/**
 * PATCH /download/upgrade/:userId
 * Body: { plan }
 * Upgrades a user's plan (for testing / admin use).
 */
export const upgradeplan = async (req, res) => {
  const { userId } = req.params;
  const { plan } = req.body;

  const validPlans = ["free", "bronze", "silver", "gold"];
  if (!validPlans.includes(plan)) {
    return res.status(400).json({
      message: `Invalid plan. Must be one of: ${validPlans.join(", ")}`,
    });
  }

  try {
    const updatedUser = await users.findByIdAndUpdate(
      userId,
      { $set: { plan } },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found." });
    }

    return res.status(200).json({
      message: `Plan updated to "${plan}" successfully.`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Upgrade plan error:", error);
    return res.status(500).json({ message: "Something went wrong." });
  }
};
