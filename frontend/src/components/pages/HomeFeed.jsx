import React, { useState, useEffect, useCallback } from "react";
import {
  Calendar,
  Briefcase,
  Send,
  FileText,
  CheckCheck,
  MessageCircle,
  Bookmark,
  Heart,
  Terminal,
  Trash2,
  Flag,
  Image as ImageIcon,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { resolveInstitution } from "@/institutionConfig";
import { formatRelativeTime } from "@/utils";
import { POST_TAGS } from "@/constants";
import {
  apiGetPosts,
  apiCreatePost,
  apiToggleLike,
  apiToggleSavePost,
  apiAddComment,
  apiDeletePost,
  apiSubmitReport,
  apiGetDashboardStats,
} from "@/api";
import UserAvatar from "../shared/UserAvatar";
import RoleBadge from "../shared/RoleBadge";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";
import ImageUploadField from "../shared/ImageUploadField";
import SafeImage from "../shared/SafeImage";
import ImageLightbox from "../shared/ImageLightbox";

export default function HomeFeed({ me, toast, onNavigate }) {
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPosts, setTotalPosts] = useState(0);
  const [filterTag, setFilterTag] = useState("All");
  const [searchQ, setSearchQ] = useState("");

  // Composer state
  const [draft, setDraft] = useState("");
  const [selectedTag, setSelectedTag] = useState("General");
  const [composerImages, setComposerImages] = useState([]);
  const [showMediaUpload, setShowMediaUpload] = useState(false);
  const [posting, setPosting] = useState(false);

  // Interactions
  const [commentDraft, setCommentDraft] = useState({});
  const [openComments, setOpenComments] = useState({});
  const [lightbox, setLightbox] = useState(null);

  const currentInst = resolveInstitution(me);

  const loadFeed = useCallback(
    async (targetPage = 1, append = false) => {
      if (!append) setLoading(true);
      setError("");
      const [pRes, sRes] = await Promise.all([
        apiGetPosts({
          page: targetPage,
          limit: 15,
          tag: filterTag !== "All" ? filterTag : undefined,
          q: searchQ.trim() || undefined,
        }),
        !append ? apiGetDashboardStats() : Promise.resolve(null),
      ]);

      if (pRes?.success) {
        const list = pRes.data || [];
        setPosts((prev) => (append ? [...prev, ...list] : list));
        setPage(pRes.page || targetPage);
        setTotalPages(pRes.totalPages || 1);
        setTotalPosts(pRes.total ?? list.length);
      } else {
        setError(pRes?.message || "Failed to load campus feed");
      }

      if (sRes?.success) {
        setStats(sRes.data);
      }
      setLoading(false);
    },
    [filterTag, searchQ]
  );

  useEffect(() => {
    loadFeed(1, false);
  }, [loadFeed]);

  async function handlePublish(e) {
    e?.preventDefault();
    if (!draft.trim()) {
      toast("Please write something before publishing.");
      return;
    }
    setPosting(true);
    const res = await apiCreatePost({
      text: draft.trim(),
      tag: selectedTag,
      images: composerImages,
    });
    setPosting(false);

    if (!res?.success) {
      toast(res?.message || "Could not create post");
      return;
    }

    setDraft("");
    setComposerImages([]);
    setShowMediaUpload(false);
    toast("Published to Campus Feed");
    loadFeed(1, false);
  }

  async function handleLike(postId) {
    const res = await apiToggleLike(postId);
    if (res?.success) {
      setPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, likes: res.likes } : p)));
    } else {
      toast(res?.message || "Could not update reaction");
    }
  }

  async function handleSave(postId) {
    const res = await apiToggleSavePost(postId);
    if (res?.success) {
      setPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, savedBy: res.savedBy } : p)));
      toast(res.saved ? "Saved to your profile" : "Removed from saved posts");
    } else {
      toast(res?.message || "Could not update bookmark");
    }
  }

  async function handleComment(postId) {
    const text = (commentDraft[postId] || "").trim();
    if (!text) return;
    const res = await apiAddComment(postId, text);
    if (res?.success) {
      setPosts((prev) => prev.map((p) => (p._id === postId ? { ...p, comments: res.comments } : p)));
      setCommentDraft((c) => ({ ...c, [postId]: "" }));
    } else {
      toast(res?.message || "Could not post comment");
    }
  }

  async function handleDelete(postId) {
    const res = await apiDeletePost(postId);
    if (res?.success) {
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      toast("Post deleted");
    } else {
      toast(res?.message || "Not authorized to delete post");
    }
  }

  async function handleReport(postId) {
    const res = await apiSubmitReport({
      targetType: "post",
      targetId: postId,
      text: "Flagged by user from Campus Feed for admin moderation review",
    });
    if (res?.success) {
      toast("Reported to Admin moderation queue");
    } else {
      toast(res?.message || "Could not submit report");
    }
  }

  const myId = me?._id || me?.id;

  return (
    <div className="space-y-6">
      <ImageLightbox src={lightbox?.url} title={lightbox?.title} onClose={() => setLightbox(null)} />

      {/* Welcome Banner with live MongoDB stats */}
      <Card className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-ig-card relative overflow-hidden">
        <div
          className="absolute -right-12 -top-12 w-48 h-48 rounded-full opacity-15 blur-2xl pointer-events-none"
          style={{ background: "linear-gradient(135deg, #833AB4, #E1306C, #FCAF45)" }}
        />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5 relative z-10">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full ig-gradient-soft border border-[#E1306C]/20 px-3 py-1 text-[11px] font-semibold text-[#E1306C] mb-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              <span>{currentInst.name} · {currentInst.session || "2026 – 2027"}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
              Welcome back, <span className="ig-gradient-text">{me?.name?.split(" ")[0]}</span>
            </h2>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1 leading-relaxed">
              Live campus dispatches, faculty circulars, club updates, and placement opportunities from MongoDB.
            </p>

            <div className="flex gap-2 flex-wrap mt-4">
              <Button size="sm" className="h-8 text-xs gap-1.5" onClick={() => onNavigate("events")}>
                <Calendar size={13} />
                <span>Campus Events ({stats?.events ?? "—"})</span>
              </Button>
              <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => onNavigate("placement")}>
                <Briefcase size={13} />
                <span>Active Drives ({stats?.jobs?.active ?? "—"})</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 flex-none">
            <div className="bg-muted/40 border border-border rounded-xl px-4 py-2.5 min-w-[130px]">
              <div className="text-[11px] text-muted-foreground font-medium">Campus Members</div>
              <div className="text-lg font-extrabold text-foreground mt-0.5">
                {stats?.users?.total ?? "—"}
              </div>
            </div>
            <div className="bg-muted/40 border border-border rounded-xl px-4 py-2.5 min-w-[130px]">
              <div className="text-[11px] text-muted-foreground font-medium">Gallery Photos</div>
              <div className="text-lg font-extrabold ig-gradient-text mt-0.5">
                {stats?.gallery ?? "—"}
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Main Grid: Feed + Right Rail */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6 items-start">
        <div className="space-y-4">
          {/* Post Composer */}
          <Card className="border border-border bg-card p-4 sm:p-5 rounded-2xl shadow-xs">
            <form onSubmit={handlePublish} className="flex gap-3">
              <UserAvatar name={me?.name} src={me?.profilePicture} size={40} ring />
              <div className="flex-1 space-y-3">
                <textarea
                  className="cc-textarea resize-none min-h-[72px] text-xs sm:text-sm"
                  rows={2}
                  placeholder={`Share a post, notice, or photo with ${currentInst.shortName}…`}
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                />

                {showMediaUpload && (
                  <ImageUploadField
                    folder="posts"
                    label="Attach Images"
                    multiple
                    maxFiles={4}
                    value={composerImages}
                    onChange={setComposerImages}
                    onError={(m) => toast(m)}
                    compact
                  />
                )}

                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {POST_TAGS.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTag(t)}
                        className={cn(
                          "px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all border",
                          selectedTag === t
                            ? "ig-gradient text-white border-transparent shadow-xs"
                            : "bg-muted/50 text-muted-foreground border-border hover:text-foreground"
                        )}
                      >
                        {t}
                      </button>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-7 px-2.5 text-[11px] rounded-full gap-1"
                      onClick={() => setShowMediaUpload((s) => !s)}
                    >
                      <ImageIcon size={12} className="text-[#E1306C]" />
                      <span>{showMediaUpload ? "Hide Photos" : `Add Photo${composerImages.length ? ` (${composerImages.length})` : ""}`}</span>
                    </Button>
                  </div>

                  <Button type="submit" disabled={posting} size="sm" className="h-8 px-4 text-xs gap-1.5">
                    <span>{posting ? "Publishing..." : "Publish"}</span>
                    <Send size={12} />
                  </Button>
                </div>
              </div>
            </form>
          </Card>

          {/* Filter & Search Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="flex gap-1.5 flex-wrap">
              {["All", ...POST_TAGS].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setFilterTag(tag)}
                  className={cn(
                    "px-3 py-1 rounded-full text-xs font-semibold transition-all border",
                    filterTag === tag
                      ? "ig-gradient text-white border-transparent"
                      : "bg-card text-muted-foreground border-border hover:text-foreground"
                  )}
                >
                  {tag}
                </button>
              ))}
            </div>
            <div className="relative sm:w-56">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQ}
                onChange={(e) => setSearchQ(e.target.value)}
                placeholder="Search posts..."
                className="pl-8 h-8 text-xs rounded-full"
              />
            </div>
          </div>

          {/* Feed Stream */}
          {loading ? (
            <LoadingState label="Loading campus feed..." />
          ) : error ? (
            <ErrorState message={error} onRetry={() => loadFeed(1, false)} />
          ) : posts.length === 0 ? (
            <Empty title="No posts yet">
              Be the first to share a campus update, departmental circular, or project milestone!
            </Empty>
          ) : (
            <div className="space-y-4">
              {posts.map((p) => {
                const likes = p.likes || [];
                const savedBy = p.savedBy || [];
                const comments = p.comments || [];
                const liked = likes.some((id) => String(id) === String(myId));
                const saved = savedBy.some((id) => String(id) === String(myId));
                const open = !!openComments[p._id];
                const authorId = p.author?._id || p.author;
                const canDelete = String(authorId) === String(myId) || me?.role === "admin";
                const avatarSrc = p.author?.profilePicture || null;
                const postImages = (p.images && p.images.length ? p.images : (p.attachments || []).map((url) => ({ url })));

                return (
                  <Card key={p._id} className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs space-y-3 cc-hover-card">
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex gap-3 items-center">
                        <UserAvatar name={p.authorName} src={avatarSrc} size={40} ring />
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-xs sm:text-sm text-foreground">{p.authorName}</span>
                            <RoleBadge role={p.role} />
                          </div>
                          <div className="text-[11px] text-muted-foreground">
                            {p.dept || "Campus"} · {formatRelativeTime(p.createdAt)}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Badge variant="outline" className="text-[10px]">
                          {p.tag}
                        </Badge>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDelete(p._id)}
                            className="p-1.5 rounded-lg text-muted-foreground hover:text-[#FD1D1D] hover:bg-[#FD1D1D]/10 transition-colors"
                            title="Delete post"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </div>

                    {p.tag === "Announcement" && (
                      <div className="flex items-center gap-2 text-[11px] font-semibold text-[#E1306C] bg-[#E1306C]/10 border border-[#E1306C]/20 rounded-xl px-3 py-1.5">
                        <FileText size={13} />
                        <span>Official Notice · {p.refCode || "Campus Circular"}</span>
                      </div>
                    )}

                    {p.tag === "Project Update" && p.commitRef && (
                      <div className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground bg-muted px-2.5 py-1 rounded-lg font-mono">
                        <Terminal size={11} />
                        <span>{p.commitRef}</span>
                      </div>
                    )}

                    <p className="text-xs sm:text-sm text-foreground/95 leading-relaxed whitespace-pre-wrap">
                      {p.text}
                    </p>

                    {postImages.length > 0 && (
                      <div
                        className={cn(
                          "grid gap-2 pt-1",
                          postImages.length === 1 ? "grid-cols-1" : "grid-cols-2"
                        )}
                      >
                        {postImages.map((img, idx) => (
                          <div key={idx} className="rounded-xl overflow-hidden border border-border bg-muted/30">
                            <SafeImage
                              src={img.url}
                              alt={`Post attachment ${idx + 1}`}
                              className={cn(
                                "w-full object-cover",
                                postImages.length === 1 ? "max-h-96" : "h-48"
                              )}
                              onClick={() => setLightbox({ url: img.url, title: `${p.authorName} · ${p.tag}` })}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-border/70 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          className={cn(
                            "cc-like-btn",
                            liked ? "bg-[#E1306C]/10 text-[#E1306C] font-semibold" : "text-muted-foreground"
                          )}
                          onClick={() => handleLike(p._id)}
                        >
                          {p.tag === "Announcement" ? (
                            <CheckCheck size={14} />
                          ) : (
                            <Heart size={14} fill={liked ? "currentColor" : "none"} />
                          )}
                          <span>{likes.length}</span>
                        </button>

                        <button
                          type="button"
                          className="cc-like-btn text-muted-foreground"
                          onClick={() => setOpenComments((o) => ({ ...o, [p._id]: !o[p._id] }))}
                        >
                          <MessageCircle size={14} />
                          <span>{comments.length} Comments</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleReport(p._id)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-[#F77737] hover:bg-muted transition-colors"
                          title="Report post"
                        >
                          <Flag size={13} />
                        </button>
                        <button
                          type="button"
                          className={cn(
                            "p-1.5 rounded-lg transition-colors",
                            saved ? "text-[#E1306C]" : "text-muted-foreground hover:text-foreground"
                          )}
                          onClick={() => handleSave(p._id)}
                          title="Bookmark post"
                        >
                          <Bookmark size={14} fill={saved ? "currentColor" : "none"} />
                        </button>
                      </div>
                    </div>

                    {open && (
                      <div className="mt-2 pt-3 border-t border-border/60 space-y-2">
                        {comments.length === 0 ? (
                          <div className="text-[11px] text-muted-foreground">No comments yet.</div>
                        ) : (
                          comments.map((c, idx) => (
                            <div key={c._id || idx} className="flex gap-2 items-start text-xs bg-muted/40 p-2.5 rounded-xl">
                              <span className="font-semibold text-foreground">{c.userName}:</span>
                              <span className="text-foreground/90 flex-1">{c.text}</span>
                            </div>
                          ))
                        )}
                        <div className="flex gap-2">
                          <Input
                            className="h-8 text-xs rounded-xl"
                            placeholder="Write a comment…"
                            value={commentDraft[p._id] || ""}
                            onChange={(e) => setCommentDraft((c) => ({ ...c, [p._id]: e.target.value }))}
                            onKeyDown={(e) => e.key === "Enter" && handleComment(p._id)}
                          />
                          <Button size="sm" className="h-8 text-xs px-3" onClick={() => handleComment(p._id)}>
                            Post
                          </Button>
                        </div>
                      </div>
                    )}
                  </Card>
                );
              })}

              {page < totalPages && (
                <div className="flex flex-col items-center gap-2 pt-3">
                  <span className="text-[11px] font-mono text-muted-foreground">
                    Showing {posts.length} of {totalPosts} posts from MongoDB
                  </span>
                  <Button variant="outline" size="sm" onClick={() => loadFeed(page + 1, true)}>
                    Load older posts ({totalPosts - posts.length} more)
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Rail */}
        <div className="space-y-4 sticky top-[72px] hidden lg:block">
          <Card className="rounded-2xl border border-border shadow-xs overflow-hidden bg-card">
            <div className="h-10 ig-gradient px-4 flex justify-between items-center text-xs text-white">
              <span className="font-bold tracking-wide">{currentInst.shortName} Digital ID</span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-white/20 px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <UserAvatar name={me?.name} src={me?.profilePicture} size={44} ring />
                <div className="min-w-0">
                  <div className="font-bold text-sm text-foreground truncate">{me?.name}</div>
                  <div className="text-[11px] font-mono text-muted-foreground">
                    {me?.roll ? `ID: #${me.roll}` : me?.email}
                  </div>
                  <div className="text-[11px] text-muted-foreground truncate">{me?.dept}</div>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full mt-3.5 h-8 text-xs" onClick={() => onNavigate("profile")}>
                Manage Profile & Photo
              </Button>
            </CardContent>
          </Card>

          <Card className="rounded-2xl border border-border shadow-xs p-4 space-y-2.5">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground font-bold">
              Live Campus Pulse
            </div>
            <div className="space-y-1.5 text-xs">
              {[
                ["Active Placement Drives", `${stats?.jobs?.active ?? 0} open`, "placement"],
                ["Campus Events", `${stats?.events ?? 0} listed`, "events"],
                ["Shared Gallery Photos", `${stats?.gallery ?? 0} photos`, "gallery"],
                ["Marketplace Items", `${stats?.market ?? 0} available`, "market"],
                ["Collaboration Projects", `${stats?.projects ?? 0} teams`, "projects"],
              ].map(([label, val, dest]) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => onNavigate(dest)}
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-muted/70 transition-colors flex justify-between items-center"
                >
                  <span className="text-foreground font-medium">{label}</span>
                  <span className="font-semibold text-[11px] ig-gradient-text">{val}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
