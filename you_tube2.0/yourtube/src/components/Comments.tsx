import React, { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { formatDistanceToNow } from "date-fns";
import { useUser } from "@/lib/AuthContext";
import axiosInstance from "@/lib/axiosinstance";
import { ThumbsUp, ThumbsDown, Flag, Globe } from "lucide-react";

interface Comment {
  _id: string;
  videoid: string;
  userid: string;
  commentbody: string;
  usercommented: string;
  commentedon: string;
  location?: string;
  likes?: number;
  dislikes?: number;
  reports?: number;
  likedBy?: string[];
  dislikedBy?: string[];
  status?: string;
  translatedText?: string;
}

const Comments = ({ videoId }: any) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [location, setLocation] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const { user } = useUser();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComments();
  }, [videoId]);

  const loadComments = async () => {
    try {
      const res = await axiosInstance.get(`/comment/${videoId}`);
      setComments(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading comments...</div>;
  }

  const handleSubmitComment = async () => {
    if (!user || !newComment.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await axiosInstance.post("/comment/postcomment", {
        videoid: videoId,
        userid: user._id,
        commentbody: newComment,
        usercommented: user.name,
        location: location.trim() ? location : undefined,
      });
      
      if (res.status === 400) {
        alert(res.data.message);
        setIsSubmitting(false);
        return;
      }

      if (res.data.comment) {
        loadComments(); // Reload to get the proper masked location and ID from backend
      }
      setNewComment("");
      setLocation("");
    } catch (error: any) {
      console.error("Error adding comment:", error);
      if (error.response && error.response.status === 400) {
        alert(error.response.data.message || "Comment violates guidelines.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (comment: Comment) => {
    setEditingCommentId(comment._id);
    setEditText(comment.commentbody);
  };

  const handleUpdateComment = async () => {
    if (!editText.trim()) return;
    try {
      const res = await axiosInstance.post(
        `/comment/editcomment/${editingCommentId}`,
        { commentbody: editText }
      );
      if (res.data) {
        setComments((prev) =>
          prev.map((c) =>
            c._id === editingCommentId ? { ...c, commentbody: editText } : c
          )
        );
        setEditingCommentId(null);
        setEditText("");
      }
    } catch (error: any) {
      console.log(error);
      if (error.response && error.response.status === 400) {
        alert(error.response.data.message || "Comment violates guidelines.");
      }
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await axiosInstance.delete(`/comment/deletecomment/${id}`);
      if (res.data.comment) {
        setComments((prev) => prev.filter((c) => c._id !== id));
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleLike = async (id: string) => {
    if (!user) return;
    try {
      const res = await axiosInstance.post(`/comment/likecomment/${id}`, { userid: user._id });
      setComments((prev) => prev.map((c) => c._id === id ? { ...c, likes: res.data.likes, dislikes: res.data.dislikes, likedBy: res.data.likedBy, dislikedBy: res.data.dislikedBy } : c));
    } catch (error) {
      console.log(error);
    }
  };

  const handleDislike = async (id: string) => {
    if (!user) return;
    try {
      const res = await axiosInstance.post(`/comment/dislikecomment/${id}`, { userid: user._id });
      setComments((prev) => prev.map((c) => c._id === id ? { ...c, likes: res.data.likes, dislikes: res.data.dislikes, likedBy: res.data.likedBy, dislikedBy: res.data.dislikedBy } : c));
    } catch (error) {
      console.log(error);
    }
  };

  const handleReport = async (id: string) => {
    if (!user) return;
    try {
      const res = await axiosInstance.post(`/comment/reportcomment/${id}`, { userid: user._id });
      setComments((prev) => prev.map((c) => c._id === id ? { ...c, reports: res.data.reports, status: res.data.status } : c));
      alert("Comment reported.");
    } catch (error) {
      console.log(error);
    }
  };

  const handleTranslate = async (id: string) => {
    try {
      const res = await axiosInstance.post(`/comment/translatecomment/${id}`, { targetLang: "en" }); // Default translating to EN for demo
      setComments((prev) => prev.map((c) => c._id === id ? { ...c, translatedText: res.data.translatedText } : c));
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">{comments.length} Comments</h2>

      {user && (
        <div className="flex gap-4">
          <Avatar className="w-10 h-10">
            <AvatarImage src={user.image || ""} />
            <AvatarFallback>{user.name?.[0] || "U"}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <Textarea
              placeholder="Add a comment..."
              value={newComment}
              onChange={(e: any) => setNewComment(e.target.value)}
              className="min-h-[80px] resize-none border-0 border-b-2 rounded-none focus-visible:ring-0"
            />
            <div className="flex items-center gap-2">
              <Input 
                placeholder="Location (Optional, City will be masked)"
                value={location}
                onChange={(e: any) => setLocation(e.target.value)}
                className="w-1/2"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="ghost"
                onClick={() => setNewComment("")}
                disabled={!newComment.trim()}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmitComment}
                disabled={!newComment.trim() || isSubmitting}
              >
                Comment
              </Button>
            </div>
          </div>
        </div>
      )}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-gray-500 italic">
            No comments yet. Be the first to comment!
          </p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="flex gap-4">
              <Avatar className="w-10 h-10">
                <AvatarImage src="/placeholder.svg?height=40&width=40" />
                <AvatarFallback>{comment.usercommented[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-sm">
                    {comment.usercommented}
                  </span>
                  <span className="text-xs text-gray-600">
                    {formatDistanceToNow(new Date(comment.commentedon))} ago
                  </span>
                  {comment.location && (
                     <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                       📍 {comment.location}
                     </span>
                  )}
                  {comment.status === 'flagged_for_review' && (
                     <span className="text-xs text-red-500 bg-red-100 px-2 py-0.5 rounded-full">
                       Flagged for review
                     </span>
                  )}
                </div>

                {editingCommentId === comment._id ? (
                  <div className="space-y-2">
                    <Textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                    />
                    <div className="flex gap-2 justify-end">
                      <Button
                        onClick={handleUpdateComment}
                        disabled={!editText.trim()}
                      >
                        Save
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() => {
                          setEditingCommentId(null);
                          setEditText("");
                        }}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-sm">{comment.commentbody}</p>
                    {comment.translatedText && (
                      <p className="text-sm text-blue-600 italic mt-1">{comment.translatedText}</p>
                    )}
                    
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                      <button onClick={() => handleLike(comment._id)} className="flex items-center gap-1 hover:text-blue-600">
                        <ThumbsUp size={14} className={comment.likedBy?.includes(user?._id || "") ? "text-blue-600 fill-blue-600" : ""} /> {comment.likes || 0}
                      </button>
                      <button onClick={() => handleDislike(comment._id)} className="flex items-center gap-1 hover:text-blue-600">
                        <ThumbsDown size={14} className={comment.dislikedBy?.includes(user?._id || "") ? "text-blue-600 fill-blue-600" : ""} /> {comment.dislikes || 0}
                      </button>
                      <button onClick={() => handleTranslate(comment._id)} className="flex items-center gap-1 hover:text-blue-600">
                        <Globe size={14} /> Translate
                      </button>
                      <button onClick={() => handleReport(comment._id)} className="flex items-center gap-1 hover:text-red-600">
                        <Flag size={14} /> Report
                      </button>
                      
                      {comment.userid === user?._id && (
                        <>
                          <button onClick={() => handleEdit(comment)} className="hover:text-blue-600">
                            Edit
                          </button>
                          <button onClick={() => handleDelete(comment._id)} className="hover:text-red-600">
                            Delete
                          </button>
                        </>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Comments;

