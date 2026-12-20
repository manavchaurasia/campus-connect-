import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, Trash2, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  apiGetMarket,
  apiCreateMarketItem,
  apiMarkItemSold,
  apiDeleteMarketItem,
  apiStartThread,
} from "@/api";
import SectionHead from "../shared/SectionHead";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";
import ImageUploadField from "../shared/ImageUploadField";
import SafeImage from "../shared/SafeImage";
import ImageLightbox from "../shared/ImageLightbox";

const MARKET_CATS = ["All", "Books", "Electronics", "Stationery", "Hostel", "Apparel", "Other"];

export default function MarketView({ me, toast, onNavigate, onOpenThread }) {
  const [items, setItems] = useState([]);
  const [catFilter, setCatFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const [form, setForm] = useState({
    title: "",
    price: "",
    cond: "Like New",
    cat: "Books",
    desc: "",
    image: null,
  });

  const myId = me?._id || me?.id;

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await apiGetMarket({
      cat: catFilter !== "All" ? catFilter : undefined,
      limit: 30,
    });
    if (res?.success) {
      setItems(res.data || []);
    } else {
      setError(res?.message || "Failed to load marketplace listings");
    }
    setLoading(false);
  }, [catFilter]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.price.trim()) {
      toast("Title and price are required.");
      return;
    }

    setSubmitting(true);
    const res = await apiCreateMarketItem({
      title: form.title.trim(),
      price: form.price.trim(),
      cond: form.cond,
      cat: form.cat,
      desc: form.desc.trim(),
      imageUrl: form.image?.url || null,
      imagePublicId: form.image?.publicId || null,
    });
    setSubmitting(false);

    if (!res?.success) {
      toast(res?.message || "Could not create listing");
      return;
    }

    setForm({ title: "", price: "", cond: "Like New", cat: "Books", desc: "", image: null });
    setShowForm(false);
    toast("Listing published to Marketplace");
    loadItems();
  }

  async function handleMarkSold(id) {
    const res = await apiMarkItemSold(id);
    if (res?.success) {
      setItems((prev) => prev.filter((it) => it._id !== id));
      toast("Item marked as sold");
    } else {
      toast(res?.message || "Not authorized");
    }
  }

  async function handleDelete(id) {
    const res = await apiDeleteMarketItem(id);
    if (res?.success) {
      setItems((prev) => prev.filter((it) => it._id !== id));
      toast("Listing removed");
    } else {
      toast(res?.message || "Not authorized");
    }
  }

  async function handleInquire(sellerId) {
    if (!sellerId) return;
    const res = await apiStartThread(sellerId);
    if (res?.success && res.data) {
      onOpenThread?.(res.data._id);
      onNavigate("messages");
    } else {
      toast(res?.message || "Could not open message thread");
    }
  }

  return (
    <div className="space-y-6">
      <ImageLightbox src={lightbox?.url} title={lightbox?.title} onClose={() => setLightbox(null)} />

      <SectionHead
        eyebrow="Campus Swap Shop"
        title="Student Marketplace"
        sub="Textbooks, scientific calculators, electronics, and essentials exchanged directly among campus members."
        action={
          <Button size="sm" className="gap-1.5" onClick={() => setShowForm((s) => !s)}>
            {showForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showForm ? "Cancel" : "Post Listing"}</span>
          </Button>
        }
      />

      <div className="flex gap-1.5 flex-wrap">
        {MARKET_CATS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCatFilter(cat)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border",
              catFilter === cat
                ? "ig-gradient text-white border-transparent shadow-xs"
                : "bg-card text-muted-foreground border-border hover:text-foreground"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {showForm && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-[#E1306C]/35 shadow-ig-card bg-card">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="font-display font-bold text-lg text-foreground">Post Marketplace Listing</div>
            <Input
              required
              placeholder="Item Title (e.g. Casio fx-991CW Calculator)"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                required
                placeholder="Price (e.g. ₹350)"
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              />
              <select className="cc-select" value={form.cond} onChange={(e) => setForm((f) => ({ ...f, cond: e.target.value }))}>
                <option>Like New</option>
                <option>Good</option>
                <option>Fair</option>
                <option>Heavily used</option>
              </select>
              <select className="cc-select" value={form.cat} onChange={(e) => setForm((f) => ({ ...f, cat: e.target.value }))}>
                {MARKET_CATS.filter((c) => c !== "All").map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <textarea
              className="cc-textarea"
              placeholder="Condition notes, edition, or pickup spot on campus…"
              value={form.desc}
              onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
            />
            <ImageUploadField
              folder="market"
              label="Item Photo (Optional)"
              value={form.image}
              onChange={(image) => setForm((f) => ({ ...f, image }))}
              onError={(m) => toast(m)}
            />
            <Button type="submit" disabled={submitting} className="font-bold">
              {submitting ? "Publishing..." : "Publish Listing"}
            </Button>
          </form>
        </Card>
      )}

      {loading ? (
        <LoadingState label="Loading marketplace items..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadItems} />
      ) : items.length === 0 ? (
        <Empty title="No items listed">
          Post textbooks, electronics, or lab equipment for fellow students using Post Listing.
        </Empty>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((m) => {
            const sellerId = m.seller?._id || m.seller;
            const isSeller = String(sellerId) === String(myId);
            const canDelete = isSeller || me?.role === "admin";

            return (
              <div key={m._id} className="cc-classified-card overflow-hidden">
                {m.imageUrl && (
                  <div className="h-44 bg-muted overflow-hidden">
                    <SafeImage
                      src={m.imageUrl}
                      alt={m.title}
                      className="w-full h-full object-cover"
                      onClick={() => setLightbox({ url: m.imageUrl, title: `${m.title} · ${m.price}` })}
                    />
                  </div>
                )}

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <span className="font-mono text-[10px] uppercase font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        {m.cat}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="cc-price-stamp">{m.price}</span>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDelete(m._id)}
                            className="p-1 rounded-lg text-muted-foreground hover:text-[#FD1D1D]"
                            title="Delete listing"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>

                    <h3 className="font-display font-bold text-base text-foreground mt-1 line-clamp-1">
                      {m.title}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <span>By <strong className="text-foreground">{m.sellerName}</strong></span>
                      <span>·</span>
                      <span className="text-[#E1306C] font-semibold">{m.cond}</span>
                    </div>

                    {m.desc && (
                      <p className="text-xs text-muted-foreground mt-2.5 line-clamp-2 leading-relaxed bg-muted/30 p-2.5 rounded-xl border border-border/60">
                        {m.desc}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 mt-4 border-t border-border/60">
                    {isSeller ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        className="w-full text-xs font-bold"
                        onClick={() => handleMarkSold(m._id)}
                      >
                        Mark Exchanged / Sold
                      </Button>
                    ) : (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full text-xs font-bold gap-1.5"
                        onClick={() => handleInquire(sellerId)}
                      >
                        <MessageSquare size={13} />
                        Message Seller
                      </Button>
                    )}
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
