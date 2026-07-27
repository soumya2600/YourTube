"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  Download,
  Crown,
  Star,
  Zap,
  Shield,
  Calendar,
  FileVideo,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import axiosInstance from "@/lib/axiosinstance";
import { useUser } from "@/lib/AuthContext";

const PLAN_META: Record<
  string,
  { label: string; color: string; bg: string; icon: React.ReactNode; limit: string }
> = {
  free: {
    label: "Free",
    color: "text-gray-600",
    bg: "bg-gray-100",
    icon: <Shield className="w-3 h-3" />,
    limit: "1 download/day",
  },
  basic: {
    label: "Basic",
    color: "text-blue-600",
    bg: "bg-blue-50",
    icon: <Star className="w-3 h-3" />,
    limit: "5 downloads/day",
  },
  premium: {
    label: "Premium",
    color: "text-purple-600",
    bg: "bg-purple-50",
    icon: <Zap className="w-3 h-3" />,
    limit: "20 downloads/day",
  },
  pro: {
    label: "Pro",
    color: "text-amber-600",
    bg: "bg-amber-50",
    icon: <Crown className="w-3 h-3" />,
    limit: "Unlimited",
  },
};

export default function DownloadsContent() {
  const [downloads, setDownloads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloadStatus, setDownloadStatus] = useState<{
    plan: string;
    limit: number | null;
    used: number;
    remaining: number | null;
  } | null>(null);
  const { user } = useUser();

  useEffect(() => {
    if (user) {
      loadDownloads();
      loadStatus();
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadDownloads = async () => {
    if (!user) return;
    try {
      const res = await axiosInstance.get(`/download/${user._id}`);
      setDownloads(res.data);
    } catch (error) {
      console.error("Error loading downloads:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadStatus = async () => {
    if (!user) return;
    try {
      const res = await axiosInstance.get(`/download/status/${user._id}`);
      setDownloadStatus(res.data);
    } catch (error) {
      console.error("Error loading download status:", error);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center px-4">
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-5">
          <Download className="w-10 h-10 text-gray-400" />
        </div>
        <h2 className="text-xl font-semibold mb-2">
          Sign in to see your downloads
        </h2>
        <p className="text-gray-500 max-w-sm">
          Your downloaded videos will appear here. Sign in to track and manage
          your downloads.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-4 p-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex gap-4 animate-pulse">
            <div className="w-40 aspect-video bg-gray-200 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-2 py-1">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
              <div className="h-3 bg-gray-200 rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const currentPlan = downloadStatus?.plan || "free";
  const planInfo = PLAN_META[currentPlan] || PLAN_META.free;

  return (
    <div className="space-y-6">
      {/* Plan & quota header card */}
      <div className="rounded-xl border border-gray-100 bg-gradient-to-r from-gray-50 to-white p-4 flex flex-col sm:flex-row sm:items-center gap-4 justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-full ${planInfo.bg} flex items-center justify-center`}
          >
            <span className={planInfo.color}>{planInfo.icon}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm">
                {planInfo.label} Plan
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${planInfo.bg} ${planInfo.color}`}
              >
                {planInfo.limit}
              </span>
            </div>
            {downloadStatus && downloadStatus.limit !== null ? (
              <div className="mt-1">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-32 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all duration-300"
                      style={{
                        width: `${Math.min(
                          100,
                          (downloadStatus.used / downloadStatus.limit) * 100
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="text-xs text-gray-500">
                    {downloadStatus.used}/{downloadStatus.limit} today
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500 mt-0.5">
                Unlimited downloads
              </p>
            )}
          </div>
        </div>
        {currentPlan !== "pro" && (
          <div className="text-xs text-gray-500 border rounded-lg px-3 py-2 bg-white">
            <p className="font-medium text-gray-700 mb-0.5">Upgrade your plan</p>
            <p>Basic → 5/day &nbsp;|&nbsp; Premium → 20/day &nbsp;|&nbsp; Pro → Unlimited</p>
          </div>
        )}
      </div>

      {/* Total count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          {downloads.length} {downloads.length === 1 ? "video" : "videos"}{" "}
          downloaded
        </p>
      </div>

      {downloads.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
            <FileVideo className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-lg font-semibold mb-2">No downloads yet</h2>
          <p className="text-gray-500 text-sm max-w-xs">
            Videos you download will appear here. Find a video and click the
            Download button to get started.
          </p>
          <Link href="/">
            <Button className="mt-4" variant="outline">
              Browse videos
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {downloads.map((item) => {
            const itemPlan = item.userPlan || "free";
            const itemPlanInfo = PLAN_META[itemPlan] || PLAN_META.free;
            return (
              <div
                key={item._id}
                className="flex gap-4 group p-3 rounded-xl hover:bg-gray-50 transition-colors"
              >
                {/* Thumbnail */}
                <Link
                  href={`/watch/${item.videoid?._id}`}
                  className="flex-shrink-0"
                >
                  <div className="relative w-40 aspect-video bg-gray-100 rounded-lg overflow-hidden">
                    <video
                      src={`${
                        process.env.NEXT_PUBLIC_BACKEND_URL ||
                        process.env.BACKEND_URL ||
                        "http://localhost:5000"
                      }/${item.videoid?.filepath}`}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Download className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link href={`/watch/${item.videoid?._id}`}>
                    <h3 className="font-medium text-sm line-clamp-2 group-hover:text-blue-600 transition-colors mb-1">
                      {item.videoid?.videotitle}
                    </h3>
                  </Link>
                  <p className="text-sm text-gray-500">
                    {item.videoid?.videochanel}
                  </p>
                  <p className="text-sm text-gray-500">
                    {item.videoid?.views?.toLocaleString()} views
                  </p>

                  {/* Download metadata */}
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <div className="flex items-center gap-1 text-xs text-gray-400">
                      <Calendar className="w-3 h-3" />
                      <span>
                        Downloaded{" "}
                        {formatDistanceToNow(new Date(item.downloadedAt))} ago
                      </span>
                    </div>
                    <span
                      className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium ${itemPlanInfo.bg} ${itemPlanInfo.color}`}
                    >
                      {itemPlanInfo.icon}
                      {itemPlanInfo.label}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
