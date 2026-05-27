"use client";

import axios from "axios";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

// TYPES
type Reply = {
  _id: string;
  userId: string;
  author: string;
  text: string;
  createdAt?: string;
};

type Comment = {
  _id: string;
  userId: string;
  author: string;
  text: string;
  createdAt?: string;
  replies?: Reply[];
};

type Blog = {
  _id: string;
  title: string;
  description: string;
  category: string;
  author: string;
  userId: string;
  likes: string[];
  comments: Comment[];
  createdAt: string;
  isPreview: boolean;
};

type User = {
  id: string;
  name: string;
};

// READING TIME
const getReadingTime = (text: string) => {
  const words = text.replace(/<[^>]*>/g, "").trim().split(/\s+/).length;
  const minutes = Math.ceil(words / 200);
  return `${minutes} min read`;
};

// FORMAT DATE
const formatDate = (dateStr?: string) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function BlogPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const API = process.env.NEXT_PUBLIC_BACKEND_URL;

  const [blog, setBlog] = useState<Blog | null>(null);
  const [loading, setLoading] = useState(true);
  const [userLoading, setUserLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [user, setUser] = useState<User | null>(null);

  // COMMENT
  const [commentText, setCommentText] = useState("");
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [editCommentText, setEditCommentText] = useState("");

  // REPLY
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [editingReply, setEditingReply] = useState<string | null>(null);
  const [editReplyText, setEditReplyText] = useState("");

  // USER
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));
    setUserLoading(false);
  }, []);

  useEffect(() => {
    if (userLoading) return;
    fetchBlog();
  }, [id, API, userLoading, user]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const fetchBlog = async () => {
    try {
      setLoading(true);
      const url = user
        ? `${API}/blogs/single/${id}?userId=${user.id}`
        : `${API}/blogs/single/${id}`;
      const res = await axios.get(url);
      setBlog(res.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load blog");
    } finally {
      setLoading(false);
    }
  };

  const likeBlog = async () => {
    if (!user) { setError("Please login first"); return; }
    try {
      await axios.post(`${API}/blogs/like/${id}`, { userId: user.id });
      fetchBlog();
    } catch (err) {
      console.error(err);
      setError("Failed to like blog");
    }
  };

  const addComment = async () => {
    if (!user) { setError("Please login first"); return; }
    if (!commentText.trim()) { setError("Comment cannot be empty"); return; }
    try {
      await axios.post(`${API}/blogs/comment/${id}`, {
        userId: user.id,
        author: user.name,
        text: commentText,
      });
      setCommentText("");
      setMessage("Comment added!");
      fetchBlog();
    } catch (err) {
      console.error(err);
      setError("Failed to add comment");
    }
  };

  const updateComment = async (commentId: string) => {
    try {
      await axios.put(`${API}/blogs/comment/${id}/${commentId}`, {
        text: editCommentText,
      });
      setEditingComment(null);
      setEditCommentText("");
      setMessage("Comment updated!");
      fetchBlog();
    } catch (err) {
      console.error(err);
      setError("Failed to update comment");
    }
  };

  const deleteComment = async (commentId: string) => {
    try {
      await axios.delete(`${API}/blogs/comment/${id}/${commentId}`);
      setMessage("Comment deleted!");
      fetchBlog();
    } catch (err) {
      console.error(err);
      setError("Failed to delete comment");
    }
  };

  const addReply = async (commentId: string) => {
    if (!user) { setError("Please login first"); return; }
    if (!replyText.trim()) { setError("Reply cannot be empty"); return; }
    try {
      await axios.post(`${API}/blogs/comment/${id}/${commentId}/reply`, {
        userId: user.id,
        author: user.name,
        text: replyText,
      });
      setReplyText("");
      setReplyingTo(null);
      setMessage("Reply added!");
      fetchBlog();
    } catch (err) {
      console.error(err);
      setError("Failed to add reply");
    }
  };

  const updateReply = async (commentId: string, replyId: string) => {
    try {
      await axios.put(
        `${API}/blogs/comment/${id}/${commentId}/reply/${replyId}`,
        { text: editReplyText }
      );
      setEditingReply(null);
      setEditReplyText("");
      setMessage("Reply updated!");
      fetchBlog();
    } catch (err) {
      console.error(err);
      setError("Failed to update reply");
    }
  };

  const deleteReply = async (commentId: string, replyId: string) => {
    try {
      await axios.delete(
        `${API}/blogs/comment/${id}/${commentId}/reply/${replyId}`
      );
      setMessage("Reply deleted!");
      fetchBlog();
    } catch (err) {
      console.error(err);
      setError("Failed to delete reply");
    }
  };

  if (loading || userLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="h-12 w-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen bg-zinc-950 text-white flex items-center justify-center">
        Blog not found
      </div>
    );
  }

  const isPreview = blog.isPreview;
  const isLiked = blog.likes?.includes(user?.id ?? "");

  return (
    <div className="min-h-screen bg-zinc-950 text-white">

      {/* TOAST SUCCESS */}
      {message && (
        <div className="fixed top-5 right-5 bg-green-600 text-white px-5 py-3 rounded-xl shadow-xl z-50 animate-pulse">
          ✓ {message}
        </div>
      )}

      {/* TOAST ERROR */}
      {error && (
        <div className="fixed top-5 right-5 bg-red-600 text-white px-5 py-3 rounded-xl shadow-xl z-50">
          ✕ {error}
        </div>
      )}

      <div className="max-w-3xl mx-auto px-6 py-10">

        {/* BACK */}
        <button
          onClick={() => router.push("/blog")}
          className="text-zinc-500 hover:text-white transition mb-10 flex items-center gap-2 text-sm"
        >
          ← Back to Blogs
        </button>

        {/* CATEGORY */}
        <Badge className="bg-blue-600 text-white mb-4 text-xs uppercase tracking-wide">
          {blog.category}
        </Badge>

        {/* TITLE */}
        <h1 className="text-4xl font-bold leading-tight mb-6 text-white">
          {blog.title}
        </h1>

        {/* AUTHOR ROW */}
        <div className="flex items-center gap-3 mb-8">
          <Avatar className="h-11 w-11">
            <AvatarFallback className="bg-blue-600 text-white font-bold">
              {blog.author?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="font-semibold text-white text-sm">{blog.author}</p>
            <p className="text-xs text-zinc-500">
              {formatDate(blog.createdAt)} · {getReadingTime(blog.description)}
            </p>
          </div>
        </div>

        <Separator className="bg-zinc-800 mb-8" />

        {/* CONTENT */}
        {!isPreview ? (
          <div
            className="prose-content text-zinc-300 text-lg leading-9"
            dangerouslySetInnerHTML={{ __html: blog.description }}
          />
        ) : (
          <div>
            <div
              className="prose-content text-zinc-300 text-lg leading-9"
              dangerouslySetInnerHTML={{ __html: blog.description }}
            />
            <div className="mt-10 bg-zinc-900 border border-zinc-700 rounded-2xl p-8 text-center">
              <h2 className="text-2xl font-bold mb-2 text-white">Continue Reading</h2>
              <p className="text-zinc-400 mb-5">Login to access the full article and comments.</p>
              <Button onClick={() => router.push("/login")} className="bg-blue-600 hover:bg-blue-700">
                Login
              </Button>
            </div>
          </div>
        )}

        {/* ===== COMMENTS SECTION ===== */}
        {!isPreview && (
          <>
            <Separator className="bg-zinc-800 my-12" />

            {/* LIKE + COMMENT COUNT */}
            <div className="flex items-center gap-6 mb-10">
              <button
                onClick={likeBlog}
                className={`flex items-center gap-2 text-sm font-medium transition px-4 py-2 rounded-full border ${
                  isLiked
                    ? "border-pink-500 text-pink-400 bg-pink-500/10"
                    : "border-zinc-700 text-zinc-400 hover:border-pink-500 hover:text-pink-400"
                }`}
              >
                {isLiked ? "❤️" : "🤍"} {blog.likes?.length || 0} Likes
              </button>

              <div className="flex items-center gap-2 text-sm text-zinc-500 px-4 py-2 rounded-full border border-zinc-800">
                💬 {blog.comments?.length || 0} Comments
              </div>
            </div>

            {/* COMMENT INPUT BOX */}
            <div className="mb-10">
              <h2 className="text-xl font-bold mb-6 text-white">
                Responses ({blog.comments?.length || 0})
              </h2>

              {user ? (
                <div className="flex gap-3">
                  <Avatar className="h-9 w-9 shrink-0 mt-1">
                    <AvatarFallback className="bg-blue-600 text-white text-sm font-bold">
                      {user.name?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 bg-zinc-900 border border-zinc-700 rounded-2xl p-4 focus-within:border-blue-500 transition-colors">
                    <Textarea
                      placeholder="What are your thoughts?"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="bg-transparent border-none text-white placeholder-zinc-600 resize-none min-h-[80px] p-0 focus-visible:ring-0 text-sm"
                    />
                    {commentText.trim() && (
                      <div className="flex justify-end mt-3 pt-3 border-t border-zinc-800">
                        <div className="flex gap-2">
                          <button
                            onClick={() => setCommentText("")}
                            className="text-zinc-500 hover:text-white text-sm px-3 py-1 transition"
                          >
                            Cancel
                          </button>
                          <Button
                            onClick={addComment}
                            size="sm"
                            className="bg-blue-600 hover:bg-blue-700 rounded-full px-5"
                          >
                            Respond
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center">
                  <p className="text-zinc-400 mb-4 text-sm">Join the discussion</p>
                  <Button
                    onClick={() => router.push("/login")}
                    className="bg-blue-600 hover:bg-blue-700 rounded-full"
                  >
                    Login to Comment
                  </Button>
                </div>
              )}
            </div>

            {/* COMMENTS LIST */}
            <div className="space-y-6">
              {blog.comments?.length > 0 ? (
                blog.comments.map((c) => (
                  <div key={c._id} className="group">

                    {/* COMMENT */}
                    <div className="flex gap-3">
                      <Avatar className="h-9 w-9 shrink-0 mt-1">
                        <AvatarFallback className="bg-zinc-700 text-white text-sm font-bold">
                          {c.author?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>

                      <div className="flex-1">
                        {/* AUTHOR + DATE */}
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white text-sm">{c.author}</span>
                            {c.createdAt && (
                              <span className="text-xs text-zinc-600">{formatDate(c.createdAt)}</span>
                            )}
                          </div>

                          {c.userId === user?.id && (
                            <div className="flex gap-3 text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => {
                                  setEditingComment(c._id);
                                  setEditCommentText(c.text);
                                }}
                                className="text-zinc-500 hover:text-yellow-400 transition"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteComment(c._id)}
                                className="text-zinc-500 hover:text-red-400 transition"
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>

                        {/* COMMENT TEXT or EDIT */}
                        {editingComment === c._id ? (
                          <div className="mt-2 bg-zinc-900 border border-zinc-700 rounded-xl p-3 focus-within:border-blue-500 transition-colors">
                            <Textarea
                              value={editCommentText}
                              onChange={(e) => setEditCommentText(e.target.value)}
                              className="bg-transparent border-none text-white resize-none min-h-[80px] p-0 focus-visible:ring-0 text-sm"
                            />
                            <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-zinc-800">
                              <button
                                onClick={() => { setEditingComment(null); setEditCommentText(""); }}
                                className="text-zinc-500 hover:text-white text-xs px-3 py-1 transition"
                              >
                                Cancel
                              </button>
                              <Button
                                onClick={() => updateComment(c._id)}
                                size="sm"
                                className="bg-green-600 hover:bg-green-700 rounded-full px-4 text-xs"
                              >
                                Save
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <p className="text-zinc-300 text-sm leading-7">{c.text}</p>
                        )}

                        {/* REPLY BUTTON */}
                        {user && !editingComment && (
                          <button
                            onClick={() => setReplyingTo(replyingTo === c._id ? null : c._id)}
                            className="text-xs text-zinc-500 hover:text-blue-400 mt-2 transition"
                          >
                            {replyingTo === c._id ? "Cancel" : "↩ Reply"}
                          </button>
                        )}

                        {/* REPLY INPUT */}
                        {replyingTo === c._id && (
                          <div className="mt-3 flex gap-2">
                            <Avatar className="h-7 w-7 shrink-0 mt-1">
                              <AvatarFallback className="bg-blue-600 text-white text-xs font-bold">
                                {user?.name?.charAt(0).toUpperCase()}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 bg-zinc-900 border border-zinc-700 rounded-xl p-3 focus-within:border-blue-500 transition-colors">
                              <Textarea
                                placeholder={`Reply to ${c.author}...`}
                                value={replyText}
                                onChange={(e) => setReplyText(e.target.value)}
                                className="bg-transparent border-none text-white placeholder-zinc-600 resize-none min-h-[60px] p-0 focus-visible:ring-0 text-sm"
                              />
                              {replyText.trim() && (
                                <div className="flex justify-end mt-2 pt-2 border-t border-zinc-800">
                                  <Button
                                    onClick={() => addReply(c._id)}
                                    size="sm"
                                    className="bg-blue-600 hover:bg-blue-700 rounded-full px-4 text-xs"
                                  >
                                    Reply
                                  </Button>
                                </div>
                              )}
                            </div>
                          </div>
                        )}

                        {/* REPLIES */}
                        {c.replies && c.replies.length > 0 && (
                          <div className="mt-4 pl-4 border-l-2 border-zinc-800 space-y-4">
                            {c.replies.map((reply) => (
                              <div key={reply._id} className="flex gap-3 group/reply">
                                <Avatar className="h-7 w-7 shrink-0 mt-1">
                                  <AvatarFallback className="bg-zinc-700 text-white text-xs font-bold">
                                    {reply.author?.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>

                                <div className="flex-1">
                                  <div className="flex items-center justify-between mb-1">
                                    <div className="flex items-center gap-2">
                                      <span className="font-semibold text-white text-xs">{reply.author}</span>
                                      {reply.createdAt && (
                                        <span className="text-xs text-zinc-600">{formatDate(reply.createdAt)}</span>
                                      )}
                                    </div>

                                    {reply.userId === user?.id && (
                                      <div className="flex gap-3 text-xs opacity-0 group-hover/reply:opacity-100 transition-opacity">
                                        <button
                                          onClick={() => { setEditingReply(reply._id); setEditReplyText(reply.text); }}
                                          className="text-zinc-500 hover:text-yellow-400 transition"
                                        >
                                          Edit
                                        </button>
                                        <button
                                          onClick={() => deleteReply(c._id, reply._id)}
                                          className="text-zinc-500 hover:text-red-400 transition"
                                        >
                                          Delete
                                        </button>
                                      </div>
                                    )}
                                  </div>

                                  {editingReply === reply._id ? (
                                    <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-3 focus-within:border-blue-500 transition-colors">
                                      <Textarea
                                        value={editReplyText}
                                        onChange={(e) => setEditReplyText(e.target.value)}
                                        className="bg-transparent border-none text-white resize-none min-h-[60px] p-0 focus-visible:ring-0 text-sm"
                                      />
                                      <div className="flex justify-end gap-2 mt-2 pt-2 border-t border-zinc-800">
                                        <button
                                          onClick={() => { setEditingReply(null); setEditReplyText(""); }}
                                          className="text-zinc-500 hover:text-white text-xs px-3 py-1 transition"
                                        >
                                          Cancel
                                        </button>
                                        <Button
                                          size="sm"
                                          onClick={() => updateReply(c._id, reply._id)}
                                          className="bg-green-600 hover:bg-green-700 rounded-full px-4 text-xs"
                                        >
                                          Save
                                        </Button>
                                      </div>
                                    </div>
                                  ) : (
                                    <p className="text-zinc-300 text-sm leading-6">{reply.text}</p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <Separator className="bg-zinc-900 mt-6" />
                  </div>
                ))
              ) : (
                <div className="text-center py-16">
                  <p className="text-zinc-600 text-sm">No responses yet. Be the first to share your thoughts!</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}