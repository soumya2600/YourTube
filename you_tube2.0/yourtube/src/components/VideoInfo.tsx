"use client";

import React, { useEffect, useState } from "react";
import { Avatar, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";
import {
  Clock,
  Download,
  MoreHorizontal,
  Share,
  ThumbsDown,
  ThumbsUp,
  Crown,
  CheckCircle2,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useUser } from "@/lib/AuthContext";
import axiosInstance from "@/lib/axiosinstance";
import { toast } from "sonner";

const PLAN_COLORS: Record<string, string> = {
  free: "bg-gray-200 text-gray-700",
  basic: "bg-blue-100 text-blue-700",
  premium: "bg-purple-100 text-purple-700",
  pro: "bg-amber-100 text-amber-700",
};

const VideoInfo = ({ video }: any) => {
  const [likes, setlikes] = useState(video.Like || 0);
  const [dislikes, setDislikes] = useState(video.Dislike || 0);
  const [isLiked, setIsLiked] = useState(false);
  const [isDisliked, setIsDisliked] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);
  const { user } = useUser();
  const [isWatchLater, setIsWatchLater] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<{
    plan: string;
    limit: number | null;
    used: number;
    remaining: number | null;
  } | null>(null);

  useEffect(() => {
    setlikes(video.Like || 0);
    setDislikes(video.Dislike || 0);
    setIsLiked(false);
    setIsDisliked(false);
  }, [video]);

  useEffect(() => {
    const handleviews = async () => {
      if (user) {
        try {
          return await axiosInstance.post(`/history/${video._id}`, {
            userId: user?._id,
          });
        } catch (error) {
          return console.log(error);
        }
      } else {
        return await axiosInstance.post(`/history/views/${video?._id}`);
      }
    };
    handleviews();
  }, [user]);

  // Fetch today's download status when user is available
  useEffect(() => {
    const fetchDownloadStatus = async () => {
      if (!user) return;
      try {
        const res = await axiosInstance.get(`/download/status/${user._id}`);
        setDownloadStatus(res.data);
      } catch (error) {
        console.log("Could not fetch download status", error);
      }
    };
    fetchDownloadStatus();
  }, [user]);

  const handleLike = async () => {
    if (!user) return;
    try {
      const res = await axiosInstance.post(`/like/${video._id}`, {
        userId: user?._id,
      });
      if (res.data.liked) {
        if (isLiked) {
          setlikes((prev: any) => prev - 1);
          setIsLiked(false);
        } else {
          setlikes((prev: any) => prev + 1);
          setIsLiked(true);
          if (isDisliked) {
            setDislikes((prev: any) => prev - 1);
            setIsDisliked(false);
          }
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleWatchLater = async () => {
    try {
      const res = await axiosInstance.post(`/watch/${video._id}`, {
        userId: user?._id,
      });
      if (res.data.watchlater) {
        setIsWatchLater(!isWatchLater);
      } else {
        setIsWatchLater(false);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleDislike = async () => {
    if (!user) return;
    try {
      const res = await axiosInstance.post(`/like/${video._id}`, {
        userId: user?._id,
      });
      if (!res.data.liked) {
        if (isDisliked) {
          setDislikes((prev: any) => prev - 1);
          setIsDisliked(false);
        } else {
          setDislikes((prev: any) => prev + 1);
          setIsDisliked(true);
          if (isLiked) {
            setlikes((prev: any) => prev - 1);
            setIsLiked(false);
          }
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleDownload = async () => {
    if (!user) {
      toast.error("Please sign in to download videos.");
      return;
    }

    setIsDownloading(true);
    try {
      const res = await axiosInstance.post(`/download/${video._id}`, {
        userId: user._id,
      });

      const { filepath, videotitle, used, limit } = res.data;

      // Trigger browser download
      const backendUrl =
        process.env.NEXT_PUBLIC_BACKEND_URL ||
        process.env.BACKEND_URL ||
        "http://localhost:5000";
      const fileUrl = `${backendUrl}/${filepath}`;
      const anchor = document.createElement("a");
      anchor.href = fileUrl;
      anchor.download = videotitle || "video";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);

      // Update local status
      setDownloadStatus((prev) =>
        prev ? { ...prev, used, remaining: limit ? limit - used : null } : prev
      );

      toast.success(
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-green-500" />
          <span>
            Download started!{" "}
            {limit ? `(${used}/${limit} today)` : "(Unlimited plan)"}
          </span>
        </div>
      );
    } catch (error: any) {
      if (error?.response?.status === 429) {
        const { plan, limit, used } = error.response.data;
        toast.error(
          <div className="space-y-1">
            <p className="font-semibold">Daily download limit reached</p>
            <p className="text-sm text-gray-500">
              {used}/{limit} downloads used today on your{" "}
              <span className="font-medium capitalize">{plan}</span> plan.
            </p>
            {plan !== "pro" && (
              <p className="text-xs text-blue-600 font-medium">
                Upgrade your plan for more downloads.
              </p>
            )}
          </div>,
          { duration: 5000 }
        );
      } else if (error?.response?.status === 401) {
        toast.error("Please sign in to download videos.");
      } else {
        toast.error("Failed to download video. Please try again.");
      }
    } finally {
      setIsDownloading(false);
    }
  };

  const planBadgeColor = downloadStatus
    ? PLAN_COLORS[downloadStatus.plan] || PLAN_COLORS.free
    : "";

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">{video.videotitle}</h1>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Avatar className="w-10 h-10">
            <AvatarFallback>{video.videochanel[0]}</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-medium">{video.videochanel}</h3>
            <p className="text-sm text-gray-600">1.2M subscribers</p>
          </div>
          <Button className="ml-4">Subscribe</Button>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center bg-gray-100 rounded-full">
            <Button
              variant="ghost"
              size="sm"
              className="rounded-l-full"
              onClick={handleLike}
            >
              <ThumbsUp
                className={`w-5 h-5 mr-2 ${
                  isLiked ? "fill-black text-black" : ""
                }`}
              />
              {likes.toLocaleString()}
            </Button>
            <div className="w-px h-6 bg-gray-300" />
            <Button
              variant="ghost"
              size="sm"
              className="rounded-r-full"
              onClick={handleDislike}
            >
              <ThumbsDown
                className={`w-5 h-5 mr-2 ${
                  isDisliked ? "fill-black text-black" : ""
                }`}
              />
              {dislikes.toLocaleString()}
            </Button>
          </div>
          <Button
            variant="ghost"
            size="sm"
            className={`bg-gray-100 rounded-full ${
              isWatchLater ? "text-primary" : ""
            }`}
            onClick={handleWatchLater}
          >
            <Clock className="w-5 h-5 mr-2" />
            {isWatchLater ? "Saved" : "Watch Later"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="bg-gray-100 rounded-full"
          >
            <Share className="w-5 h-5 mr-2" />
            Share
          </Button>

          {/* Download Button */}
          <div className="flex flex-col items-center gap-0.5">
            <Button
              id="download-video-btn"
              variant="ghost"
              size="sm"
              className="bg-gray-100 rounded-full relative"
              onClick={handleDownload}
              disabled={isDownloading}
            >
              <Download
                className={`w-5 h-5 mr-2 ${isDownloading ? "animate-bounce" : ""}`}
              />
              {isDownloading ? "Downloading..." : "Download"}
            </Button>

            {/* Quota indicator for logged-in users */}
            {user && downloadStatus && downloadStatus.limit !== null && (
              <div className="flex items-center gap-1">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full font-medium ${planBadgeColor}`}
                >
                  {downloadStatus.used}/{downloadStatus.limit} today
                </span>
              </div>
            )}
            {user && downloadStatus && downloadStatus.plan === "pro" && (
              <div className="flex items-center gap-1">
                <Crown className="w-3 h-3 text-amber-500" />
                <span className="text-xs text-amber-600 font-medium">
                  Unlimited
                </span>
              </div>
            )}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="bg-gray-100 rounded-full"
          >
            <MoreHorizontal className="w-5 h-5" />
          </Button>
        </div>
      </div>
      <div className="bg-gray-100 rounded-lg p-4">
        <div className="flex gap-4 text-sm font-medium mb-2">
          <span>{video.views.toLocaleString()} views</span>
          <span>{formatDistanceToNow(new Date(video.createdAt))} ago</span>
        </div>
        <div className={`text-sm ${showFullDescription ? "" : "line-clamp-3"}`}>
          <p>
            Sample video description. This would contain the actual video
            description from the database.
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="mt-2 p-0 h-auto font-medium"
          onClick={() => setShowFullDescription(!showFullDescription)}
        >
          {showFullDescription ? "Show less" : "Show more"}
        </Button>
      </div>
    </div>
  );
};

export default VideoInfo;
