import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  apiGetLostFound,
  apiReportLostFound,
  apiUpdateLostFoundStatus,
  apiDeleteLostFound,
} from "@/api";
import SectionHead from "../shared/SectionHead";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";
import ImageUploadField from "../shared/ImageUploadField";
import SafeImage from "../shared/SafeImage";
import ImageLightbox from "../shared/ImageLightbox";

export default function LostFoundView({ me, toast }) {
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const [form, setForm] = useState({
    type: "Lost",
    item: "",
    where: "",
    desc: "",
    image: null,
  });

  const myId = me?._id || me?.id;

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await apiGetLostFound({
      type: tab !== "All" ? tab : undefined,
      limit: 30,
    });
    if (res?.success) {
      setItems(res.data || []);
    } else {
      setError(res?.message || "Failed to load Lost & Found registry");
    }
    setLoading(false);
  }, [tab]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.item.trim() || !form.where.trim()) {
      toast("Item specification and location are required.");
      return;
    }

    setSubmitting(true);
    const res = await apiReportLostFound({
      type: form.type,
      item: form.item.trim(),
      where: form.where.trim(),
      desc: form.desc.trim(),
      imageUrl: form.image?.url || null,
      imagePublicId: form.image?.publicId || null,
    });
    setSubmitting(false);

    if (!res?.success) {
      toast(res?.message || "Could not submit incident report");
      return;
    }

    setForm({ type: "Lost", item: "", where: "", desc: "", image: null });
    setShowForm(false);
    toast("Incident registered in MongoDB");
    loadItems();
  }

  async function handleResolve(id) {
    const res = await apiUpdateLostFoundStatus(id, "Resolved");
    if (res?.success) {
      setItems((prev) => prev.map((it) => (it._id === id ? { ...it, status: "Resolved" } : it)));
      toast("Incident marked Resolved");
    } else {
      toast(res?.message || "Not authorized to update status");
    }
  }

  async function handleDelete(id) {
    const res = await apiDeleteLostFound(id);
    if (res?.success) {
      setItems((prev) => prev.filter((it) => it._id !== id));
      toast("Incident removed");
    } else {
      toast(res?.message || "Not authorized to delete");
    }
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <ImageLightbox src={lightbox?.url} title={lightbox?.title} onClose={() => setLightbox(null)} />

      <SectionHead
        eyebrow="Campus Security & Custody"
        title="Lost & Found Registry"
        sub="Report lost or found property with optional photo evidence to assist quick verification."
        action={
          <Button size="sm" className="gap-1.5" onClick={() => setShowForm((s) => !s)}>
            {showForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showForm ? "Cancel" : "File Incident"}</span>
          </Button>
        }
      />

      <div className="flex gap-2">
        {["All", "Lost", "Found"].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border",
              tab === t
                ? "ig-gradient text-white border-transparent shadow-xs"
                : "bg-card text-muted-foreground border-border hover:text-foreground"
            )}
          >
            {t} Entries
          </button>
        ))}
      </div>

      {showForm && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-[#E1306C]/35 shadow-ig-card bg-card">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="font-display font-bold text-lg text-foreground">File Lost & Found Report</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                className="cc-select"
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
              >
                <option>Lost</option>
                <option>Found</option>
              </select>
              <div className="sm:col-span-2">
                <Input
                  required
                  placeholder="Item Description (e.g. Casio fx-991EX Calculator)"
                  value={form.item}
                  onChange={(e) => setForm((f) => ({ ...f, item: e.target.value }))}
                />
              </div>
            </div>
            <Input
              required
              placeholder="Location last spotted or deposited (e.g. Lab 3, Canteen)"
              value={form.where}
              onChange={(e) => setForm((f) => ({ ...f, where: e.target.value }))}
            />
            <textarea
              className="cc-textarea"
              placeholder="Identifying marks or custody instructions (optional)"
              value={form.desc}
              onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
            />
            <ImageUploadField
              folder="lostfound"
              label="Item Photo (Optional)"
              value={form.image}
              onChange={(image) => setForm((f) => ({ ...f, image }))}
              onError={(m) => toast(m)}
            />
            <Button type="submit" disabled={submitting} className="font-bold">
              {submitting ? "Submitting..." : "Submit Report"}
            </Button>
          </form>
        </Card>
      )}

      {loading ? (
        <LoadingState label="Loading Lost & Found log..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadItems} />
      ) : items.length === 0 ? (
        <Empty title="No incidents logged">
          No lost or found items have been filed under this filter yet.
        </Empty>
      ) : (
        <div className="space-y-3">
          {items.map((l) => {
            const reporterId = l.reporter?._id || l.reporter;
            const canUpdate =
              String(reporterId) === String(myId) ||
              me?.role === "admin" ||
              me?.role === "faculty";
            const canDelete = String(reporterId) === String(myId) || me?.role === "admin";

            return (
              <div key={l._id} className="cc-incident-card">
                <div className="flex gap-3.5 items-start">
                  {l.imageUrl ? (
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-border flex-none bg-muted">
                      <SafeImage
                        src={l.imageUrl}
                        alt={l.item}
                        className="w-full h-full object-cover"
                        onClick={() => setLightbox({ url: l.imageUrl, title: `${l.type}: ${l.item}` })}
                      />
                    </div>
                  ) : (
                    <div
                      className={cn(
                        "w-12 h-12 rounded-xl flex flex-col items-center justify-center font-mono font-bold text-[10px] flex-none",
                        l.type === "Lost"
                          ? "bg-[#F77737]/15 text-[#F77737] border border-[#F77737]/30"
                          : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                      )}
                    >
                      <span>{l.type.toUpperCase()}</span>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {l.code && (
                        <span className="font-mono text-[10px] font-bold text-muted-foreground">{l.code}</span>
                      )}
                      <span className="font-display font-bold text-sm text-foreground">{l.item}</span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Location: <strong className="text-foreground/90">{l.where}</strong> · {l.when} · Filed by {l.by}
                    </div>
                    {l.desc && <p className="text-xs text-muted-foreground mt-1">{l.desc}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto">
                  <Badge variant={l.status === "Resolved" ? "success" : "outline"} className="text-xs font-mono">
                    {l.status}
                  </Badge>
                  {l.status === "Open" && canUpdate && (
                    <Button variant="outline" size="sm" className="text-xs font-bold" onClick={() => handleResolve(l._id)}>
                      Mark Claimed
                    </Button>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(l._id)}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-[#FD1D1D]"
                      title="Delete report"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
