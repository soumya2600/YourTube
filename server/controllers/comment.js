import comment from "../Modals/comment.js";
import mongoose from "mongoose";
import { isSafeComment } from "../utils/commentHelper.js";

export const postcomment = async (req, res) => {
  const commentdata = req.body;
  if (!isSafeComment(commentdata.commentbody)) {
    return res.status(400).json({ message: "Comment violates community guidelines." });
  }

  // Location masking: only save State/Country if location provided
  let maskedLocation = "";
  if (commentdata.location) {
    const parts = commentdata.location.split(',');
    if (parts.length > 1) {
      // E.g. "City, State, Country" -> "State, Country"
      maskedLocation = parts.slice(1).join(',').trim();
    } else {
      maskedLocation = commentdata.location;
    }
  }

  const postcomment = new comment({
    ...commentdata,
    location: maskedLocation
  });

  try {
    await postcomment.save();
    return res.status(200).json({ comment: true });
  } catch (error) {
    console.error(" error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
export const getallcomment = async (req, res) => {
  const { videoid } = req.params;
  try {
    const commentvideo = await comment.find({ videoid: videoid });
    return res.status(200).json(commentvideo);
  } catch (error) {
    console.error(" error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};
export const deletecomment = async (req, res) => {
  const { id: _id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).send("comment unavailable");
  }
  try {
    await comment.findByIdAndDelete(_id);
    return res.status(200).json({ comment: true });
  } catch (error) {
    console.error(" error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const editcomment = async (req, res) => {
  const { id: _id } = req.params;
  const { commentbody } = req.body;
  if (!mongoose.Types.ObjectId.isValid(_id)) {
    return res.status(404).send("comment unavailable");
  }
  
  if (!isSafeComment(commentbody)) {
    return res.status(400).json({ message: "Comment violates community guidelines." });
  }

  try {
    const updatecomment = await comment.findByIdAndUpdate(_id, {
      $set: { commentbody: commentbody },
    }, { new: true });
    res.status(200).json(updatecomment);
  } catch (error) {
    console.error(" error:", error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

export const likecomment = async (req, res) => {
  const { id: _id } = req.params;
  const { userid } = req.body;
  try {
    const comm = await comment.findById(_id);
    if (!comm.likedBy.includes(userid)) {
      comm.likedBy.push(userid);
      comm.likes += 1;
      comm.dislikedBy = comm.dislikedBy.filter(id => id.toString() !== userid);
      // Recalculate dislikes
      comm.dislikes = comm.dislikedBy.length;
      await comm.save();
    } else {
      comm.likedBy = comm.likedBy.filter(id => id.toString() !== userid);
      comm.likes -= 1;
      await comm.save();
    }
    return res.status(200).json(comm);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error liking comment" });
  }
};

export const dislikecomment = async (req, res) => {
  const { id: _id } = req.params;
  const { userid } = req.body;
  try {
    const comm = await comment.findById(_id);
    if (!comm.dislikedBy.includes(userid)) {
      comm.dislikedBy.push(userid);
      comm.dislikes += 1;
      comm.likedBy = comm.likedBy.filter(id => id.toString() !== userid);
      comm.likes = comm.likedBy.length;
      await comm.save();
    } else {
      comm.dislikedBy = comm.dislikedBy.filter(id => id.toString() !== userid);
      comm.dislikes -= 1;
      await comm.save();
    }
    return res.status(200).json(comm);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error disliking comment" });
  }
};

export const reportcomment = async (req, res) => {
  const { id: _id } = req.params;
  const { userid } = req.body;
  try {
    const comm = await comment.findById(_id);
    if (!comm.reportedBy.includes(userid)) {
      comm.reportedBy.push(userid);
      comm.reports += 1;
      if (comm.reports >= 5) {
        comm.status = 'flagged_for_review';
      }
      await comm.save();
    }
    return res.status(200).json(comm);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error reporting comment" });
  }
};

export const translatecomment = async (req, res) => {
  const { id: _id } = req.params;
  const { targetLang } = req.body;
  try {
    const comm = await comment.findById(_id);
    // Mock translation (In a real app, you would call a translation API like Google Translate)
    const translatedText = `[Translated to ${targetLang}]: ${comm.commentbody}`;
    return res.status(200).json({ translatedText });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Error translating comment" });
  }
};
