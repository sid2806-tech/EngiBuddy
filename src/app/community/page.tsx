"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Bookmark, Flag, Heart, MessageCircle, Plus, Send } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { EmptyState } from "@/components/EmptyState";
import { useApp } from "@/context/AppContext";
import { BRANCHES, SEMESTERS } from "@/lib/constants";
import type { CommunityPost } from "@/types";

const CATEGORIES = ["Doubt", "Project", "Hackathon", "Event", "Discussion"] as const;

export default function CommunityPage() {
  const { user, toast } = useApp();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [branch, setBranch] = useState("All");
  const [category, setCategory] = useState("All");
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [postBranch, setPostBranch] = useState("Computer");
  const [postSem, setPostSem] = useState(3);
  const [postCategory, setPostCategory] = useState<typeof CATEGORIES[number]>("Doubt");
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});

  const loadPosts = useCallback(async () => {
    const params = new URLSearchParams();
    if (branch !== "All") params.set("branch", branch);
    if (category !== "All") params.set("category", category);
    const res = await fetch(`/api/community?${params.toString()}`);
    if (res.ok) {
      const d = await res.json();
      setPosts(d.posts || []);
    }
  }, [branch, category]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const createPost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast("Sign in to publish posts.", "info");
      return;
    }
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        branch: postBranch,
        semester: postSem,
        category: postCategory,
        title,
        content,
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      toast(d.error || "Failed to post", "error");
      return;
    }
    toast("Discussion published!", "success");
    setTitle("");
    setContent("");
    setShowForm(false);
    await loadPosts();
  };

  const reactPost = async (postId: string, action: "like" | "save") => {
    if (!user) {
      toast("Sign in to interact.", "info");
      return;
    }
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, postId }),
    });
    if (res.ok) await loadPosts();
  };

  const addComment = async (postId: string) => {
    if (!user) {
      toast("Sign in to comment.", "info");
      return;
    }
    const text = (commentInputs[postId] || "").trim();
    if (!text) return;
    const res = await fetch("/api/community", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "comment", postId, content: text }),
    });
    if (res.ok) {
      setCommentInputs((p) => ({ ...p, [postId]: "" }));
      await loadPosts();
    }
  };

  const reportPost = async (postId: string) => {
    if (!user) {
      toast("Sign in to report posts.", "info");
      return;
    }
    const res = await fetch("/api/reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetType: "post",
        targetId: postId,
        reason: "Flagged by student for community moderation review.",
      }),
    });
    if (res.ok) toast("Reported for moderation review.", "success");
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              SPPU Student Community
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Branch-wise doubts, project showcases, hackathons, and campus announcements.
            </p>
          </div>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" /> New Discussion
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2">
          <select
            value={branch}
            onChange={(e) => setBranch(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900"
          >
            <option value="All">All Branches</option>
            {BRANCHES.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {showForm && (
          <form
            onSubmit={createPost}
            className="space-y-3 rounded-2xl border border-blue-200 bg-white p-5 dark:border-blue-900 dark:bg-slate-900"
          >
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              <select
                value={postBranch}
                onChange={(e) => setPostBranch(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
              <select
                value={postSem}
                onChange={(e) => setPostSem(Number(e.target.value))}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>
                    Semester {s}
                  </option>
                ))}
              </select>
              <select
                value={postCategory}
                onChange={(e) => setPostCategory(e.target.value as typeof CATEGORIES[number])}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Post title..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <textarea
              required
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Ask your doubt, share a project, or announce a campus event..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2 text-xs font-bold text-white"
            >
              Publish Post
            </button>
          </form>
        )}

        {posts.length === 0 ? (
          <EmptyState
            title="No posts in this channel yet"
            description="Start a discussion or ask an exam doubt!"
          />
        ) : (
          <div className="space-y-4">
            {posts.map((post) => {
              const liked = user ? post.likedBy.includes(user.id) : false;
              const saved = user ? post.savedBy.includes(user.id) : false;
              return (
                <div
                  key={post.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {post.category}
                      </span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {post.authorName}
                      </span>
                      <span className="text-slate-400">
                        • {post.branch} Sem {post.semester}
                      </span>
                    </div>
                    <button
                      onClick={() => reportPost(post.id)}
                      title="Report post"
                      className="text-slate-400 hover:text-red-500"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                    {post.title}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    {post.content}
                  </p>

                  <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                    <button
                      onClick={() => reactPost(post.id, "like")}
                      className={`inline-flex items-center gap-1 font-semibold ${
                        liked ? "text-orange-500" : "text-slate-500"
                      }`}
                    >
                      <Heart className="h-4 w-4" fill={liked ? "currentColor" : "none"} />
                      {post.likes}
                    </button>
                    <span className="inline-flex items-center gap-1 text-slate-500">
                      <MessageCircle className="h-4 w-4" />
                      {post.comments.length} Comments
                    </span>
                    <button
                      onClick={() => reactPost(post.id, "save")}
                      className={`inline-flex items-center gap-1 font-semibold ${
                        saved ? "text-blue-600" : "text-slate-500"
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={saved ? "currentColor" : "none"} />
                      {saved ? "Saved" : "Save"}
                    </button>
                  </div>

                  {/* Comments */}
                  <div className="mt-3 space-y-2">
                    {post.comments.map((c) => (
                      <div
                        key={c.id}
                        className="rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/70"
                      >
                        <span className="font-bold">{c.authorName}: </span>
                        <span className="text-slate-600 dark:text-slate-300">{c.content}</span>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-1">
                      <input
                        value={commentInputs[post.id] || ""}
                        onChange={(e) =>
                          setCommentInputs((p) => ({ ...p, [post.id]: e.target.value }))
                        }
                        placeholder="Write a helpful reply..."
                        className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs outline-none dark:border-slate-700 dark:bg-slate-800"
                      />
                      <button
                        onClick={() => addComment(post.id)}
                        className="rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
