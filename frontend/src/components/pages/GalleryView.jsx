import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, Heart, Trash2, Image as ImageIcon, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { GALLERY_CATEGORIES } from "@/constants";
import { formatRelativeTime } from "@/utils";
import {
  apiGetGallery,
  apiCreateGalleryItem,
  apiToggleGalleryLike,
  apiDeleteGalleryItem,
} from "@/api";
import SectionHead from "../shared/SectionHead";
import UserAvatar from "../shared/UserAvatar";
import RoleBadge from "../shared/RoleBadge";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";
import ImageUploadField from "../shared/ImageUploadField";
import SafeImage from "../shared/SafeImage";
import ImageLightbox from "../shared/ImageLightbox";

export default function GalleryView({ me, toast }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("All");
  const [searchQ, setSearchQ] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const [form, setForm] = useState({
    title: "",
    caption: "",
    category: "Campus Life",
    image: null,
  });

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await apiGetGallery({
      category: category !== "All" ? category : undefined,
      q: searchQ.trim() || undefined,
      limit: 36,
    });
    if (res?.success) {
      setItems(res.data || []);
    } else {
      setError(res?.message || "Failed to load shared gallery");
    }
    setLoading(false);
  }, [category, searchQ]);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  async function handlePublish(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.image?.url) {
      toast("Please provide a title and upload an image first.");
      return;
    }

    setSubmitting(true);
    const res = await apiCreateGalleryItem({
      title: form.title.trim(),
      caption: form.caption.trim(),
      category: form.category,
      imageUrl: form.image.url,
      imagePublicId: form.image.publicId,
      width: form.image.width,
      height: form.image.height,
      format: form.image.format,
      bytes: form.image.bytes,
    });
    setSubmitting(false);

    if (!res?.success) {
      toast(res?.message || "Failed to publish gallery photo");
      return;
    }

    setForm({ title: "", caption: "", category: "Campus Life", image: null });
    setShowForm(false);
    toast("Photo published to Shared Campus Gallery");
    loadGallery();
  }

  async function handleLike(id) {
    const res = await apiToggleGalleryLike(id);
    if (res?.success) {
      setItems((prev) => prev.map((it) => (it._id === id ? { ...it, likes: res.likes } : it)));
    }
  }

  async function handleDelete(id) {
    const res = await apiDeleteGalleryItem(id);
    if (res?.success) {
      setItems((prev) => prev.filter((it) => it._id !== id));
      toast("Photo removed from gallery");
    } else {
      toast(res?.message || "Not authorized to delete photo");
    }
  }

  const myId = me?._id || me?.id;

  return (
    <div className="space-y-6">
      <ImageLightbox src={lightbox?.url} title={lightbox?.title} onClose={() => setLightbox(null)} />

      <SectionHead
        eyebrow="Shared Campus Moments"
        title="Shared Campus Gallery"
        sub="Photos from campus events, lab builds, club showcases, sports, and student life — synced with MongoDB."
        action={
          <Button size="sm" className="gap-1.5" onClick={() => setShowForm((s) => !s)}>
            {showForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showForm ? "Cancel" : "Upload Photo"}</span>
          </Button>
        }
      />

      {showForm && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-[#E1306C]/35 shadow-ig-card bg-card">
          <form onSubmit={handlePublish} className="space-y-4">
            <div className="font-display font-bold text-lg text-foreground">Share a Photo to Campus Gallery</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                required
                placeholder="Photo Title (e.g. TechFest Hackathon Finals)"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
              <select
                className="cc-select"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
              >
                {GALLERY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <Input
              placeholder="Caption or context (optional)"
              value={form.caption}
              onChange={(e) => setForm((f) => ({ ...f, caption: e.target.value }))}
            />
            <ImageUploadField
              folder="gallery"
              label="Gallery Photo"
              value={form.image}
              onChange={(img) => setForm((f) => ({ ...f, image: img }))}
              onError={(m) => toast(m)}
            />
            <Button type="submit" disabled={submitting || !form.image?.url} className="font-bold">
              {submitting ? "Publishing..." : "Publish to Shared Gallery"}
            </Button>
          </form>
        </Card>
      )}

      <div className="flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
        <div className="flex gap-1.5 flex-wrap">
          {["All", ...GALLERY_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-semibold transition-all border",
                category === cat
                  ? "ig-gradient text-white border-transparent shadow-xs"
                  : "bg-card text-muted-foreground border-border hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative sm:w-56">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Search gallery..."
            className="pl-8 h-9 text-xs rounded-full"
          />
        </div>
      </div>

      {loading ? (
        <LoadingState label="Loading shared campus gallery..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadGallery} />
      ) : items.length === 0 ? (
        <Empty title="Gallery is empty" icon={ImageIcon}>
          Upload event moments, lab demos, or campus snapshots using the Upload Photo button above.
        </Empty>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((it) => {
            const likes = it.likes || [];
            const liked = likes.some((id) => String(id) === String(myId));
            const uploaderId = it.uploadedBy?._id || it.uploadedBy;
            const canDelete = String(uploaderId) === String(myId) || me?.role === "admin";

            return (
              <Card key={it._id} className="rounded-2xl border border-border overflow-hidden bg-card cc-hover-card flex flex-col">
                <div className="relative aspect-[4/3] bg-muted overflow-hidden group">
                  <SafeImage
                    src={it.imageUrl}
                    alt={it.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onClick={() => setLightbox({ url: it.imageUrl, title: `${it.title} · ${it.uploaderName}` })}
                  />
                  <Badge className="absolute top-3 left-3 text-[10px] shadow-sm">{it.category}</Badge>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(it._id)}
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-[#FD1D1D] text-white flex items-center justify-center transition-colors"
                      title="Delete photo"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-display font-bold text-sm text-foreground">{it.title}</h3>
                    {it.caption && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{it.caption}</p>}
                  </div>

                  <div className="flex items-center justify-between pt-2.5 border-t border-border/60">
                    <div className="flex items-center gap-2 min-w-0">
                      <UserAvatar
                        name={it.uploaderName}
                        src={it.uploadedBy?.profilePicture}
                        size={28}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-foreground truncate">{it.uploaderName}</div>
                        <div className="flex items-center gap-1.5">
                          <RoleBadge role={it.uploaderRole} />
                          <span className="text-[10px] text-muted-foreground">{formatRelativeTime(it.createdAt)}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLike(it._id)}
                      className={cn(
                        "cc-like-btn flex-none",
                        liked ? "bg-[#E1306C]/10 text-[#E1306C] font-semibold" : "text-muted-foreground"
                      )}
                    >
                      <Heart size={14} fill={liked ? "currentColor" : "none"} />
                      <span>{likes.length}</span>
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
