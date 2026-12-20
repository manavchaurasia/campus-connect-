import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, MapPin, Clock, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { avatarColor } from "@/utils";
import {
  apiGetEvents,
  apiGetMyRegistrations,
  apiCreateEvent,
  apiDeleteEvent,
  apiRegisterEvent,
  apiCancelEventRegistration,
} from "@/api";
import SectionHead from "../shared/SectionHead";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";
import ImageUploadField from "../shared/ImageUploadField";
import SafeImage from "../shared/SafeImage";
import ImageLightbox from "../shared/ImageLightbox";

const CAN_POST_EVENT_ROLES = ["club", "faculty", "placement", "admin"];

export default function EventsView({ me, toast }) {
  const [events, setEvents] = useState([]);
  const [myEventIds, setMyEventIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filterTag, setFilterTag] = useState("All");
  const [lightbox, setLightbox] = useState(null);

  const [form, setForm] = useState({
    title: "",
    host: me?.name || "",
    date: "",
    time: "10:00 AM",
    venue: "",
    cap: 100,
    fee: "Free",
    desc: "",
    tags: "Technical",
    banner: null,
  });

  const canCreate = CAN_POST_EVENT_ROLES.includes(me?.role);
  const myId = me?._id || me?.id;

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError("");
    const [eRes, rRes] = await Promise.all([
      apiGetEvents({ tag: filterTag !== "All" ? filterTag : undefined, limit: 30 }),
      apiGetMyRegistrations(),
    ]);

    if (eRes?.success) {
      setEvents(eRes.data || []);
    } else {
      setError(eRes?.message || "Failed to load events");
    }

    if (rRes?.success) {
      const ids = (rRes.data || []).map((r) => r.event?._id || r.event).filter(Boolean);
      setMyEventIds(ids.map(String));
    }
    setLoading(false);
  }, [filterTag]);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.date.trim() || !form.venue.trim() || !form.desc.trim()) {
      toast("Title, date, venue, and description are required.");
      return;
    }

    setSubmitting(true);
    const res = await apiCreateEvent({
      title: form.title.trim(),
      host: form.host.trim() || me?.name,
      date: form.date.trim(),
      time: form.time.trim() || "10:00 AM",
      venue: form.venue.trim(),
      cap: Number(form.cap) || 100,
      fee: form.fee.trim() || "Free",
      desc: form.desc.trim(),
      tags: form.tags.split(",").map((t) => t.trim()).filter(Boolean),
      bannerUrl: form.banner?.url || null,
      bannerPublicId: form.banner?.publicId || null,
    });
    setSubmitting(false);

    if (!res?.success) {
      toast(res?.message || "Could not publish event");
      return;
    }

    setForm({
      title: "",
      host: me?.name || "",
      date: "",
      time: "10:00 AM",
      venue: "",
      cap: 100,
      fee: "Free",
      desc: "",
      tags: "Technical",
      banner: null,
    });
    setShowForm(false);
    toast("Event published to campus calendar");
    loadEvents();
  }

  async function toggleRegister(ev) {
    const isReg = myEventIds.includes(String(ev._id));
    if (isReg) {
      const res = await apiCancelEventRegistration(ev._id);
      if (res?.success) {
        setMyEventIds((ids) => ids.filter((id) => id !== String(ev._id)));
        setEvents((list) =>
          list.map((e) => (e._id === ev._id ? { ...e, registeredCount: res.registeredCount } : e))
        );
        toast(`Cancelled RSVP for ${ev.title}`);
      } else {
        toast(res?.message || "Could not cancel RSVP");
      }
    } else {
      const res = await apiRegisterEvent(ev._id);
      if (res?.success) {
        setMyEventIds((ids) => [...ids, String(ev._id)]);
        setEvents((list) =>
          list.map((e) => (e._id === ev._id ? { ...e, registeredCount: res.registeredCount } : e))
        );
        toast(`RSVP confirmed for ${ev.title}`);
      } else {
        toast(res?.message || "Could not register");
      }
    }
  }

  async function handleDelete(eventId) {
    const res = await apiDeleteEvent(eventId);
    if (res?.success) {
      setEvents((list) => list.filter((e) => e._id !== eventId));
      toast("Event deleted");
    } else {
      toast(res?.message || "Not authorized to delete event");
    }
  }

  return (
    <div className="space-y-6">
      <ImageLightbox src={lightbox?.url} title={lightbox?.title} onClose={() => setLightbox(null)} />

      <SectionHead
        eyebrow="Campus Schedule"
        title="Events & Symposia"
        sub="Workshops, hackathons, cultural festivals, and placement orientations stored in MongoDB."
        action={
          canCreate && (
            <Button size="sm" className="gap-1.5" onClick={() => setShowForm((s) => !s)}>
              {showForm ? <X size={14} /> : <Plus size={14} />}
              <span>{showForm ? "Cancel" : "Post Event"}</span>
            </Button>
          )
        }
      />

      <div className="flex gap-2 flex-wrap">
        {["All", "Technical", "Workshop", "Placement", "Cultural", "Online"].map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => setFilterTag(tag)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border",
              filterTag === tag
                ? "ig-gradient text-white border-transparent shadow-xs"
                : "bg-card text-muted-foreground border-border hover:text-foreground"
            )}
          >
            {tag}
          </button>
        ))}
      </div>

      {showForm && canCreate && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-[#E1306C]/35 shadow-ig-card bg-card">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="font-display font-bold text-lg text-foreground">Schedule New Campus Event</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                required
                placeholder="Event Title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
              <Input
                required
                placeholder="Host / Organizing Body"
                value={form.host}
                onChange={(e) => setForm((f) => ({ ...f, host: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                required
                placeholder="Date (e.g. 25 Oct 2026)"
                value={form.date}
                onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              />
              <Input
                required
                placeholder="Time (e.g. 10:00 AM)"
                value={form.time}
                onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
              />
              <Input
                required
                placeholder="Venue (e.g. Main Auditorium)"
                value={form.venue}
                onChange={(e) => setForm((f) => ({ ...f, venue: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                type="number"
                min={1}
                placeholder="Capacity limit"
                value={form.cap}
                onChange={(e) => setForm((f) => ({ ...f, cap: e.target.value }))}
              />
              <Input
                placeholder="Fee (e.g. Free or ₹100)"
                value={form.fee}
                onChange={(e) => setForm((f) => ({ ...f, fee: e.target.value }))}
              />
              <Input
                placeholder="Tags (comma separated)"
                value={form.tags}
                onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
              />
            </div>
            <textarea
              required
              className="cc-textarea"
              placeholder="Event description, agenda and prerequisites…"
              value={form.desc}
              onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
            />
            <ImageUploadField
              folder="events"
              label="Event Poster / Banner (Optional)"
              value={form.banner}
              onChange={(banner) => setForm((f) => ({ ...f, banner }))}
              onError={(m) => toast(m)}
            />
            <Button type="submit" disabled={submitting} className="font-bold">
              {submitting ? "Publishing..." : "Publish Event"}
            </Button>
          </form>
        </Card>
      )}

      {loading ? (
        <LoadingState label="Loading campus events..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadEvents} />
      ) : events.length === 0 ? (
        <Empty title="No events scheduled">
          {canCreate
            ? "Create the first campus event or workshop using the Post Event button."
            : "No events have been scheduled by clubs or departments yet."}
        </Empty>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {events.map((ev) => {
            const registered = myEventIds.includes(String(ev._id));
            const regCount = ev.registeredCount || 0;
            const full = regCount >= (ev.cap || 100);
            const pct = Math.round((regCount / (ev.cap || 1)) * 100);
            const organizerId = ev.organizer?._id || ev.organizer;
            const canDelete = String(organizerId) === String(myId) || me?.role === "admin";

            return (
              <Card
                key={ev._id}
                className="rounded-2xl border border-border overflow-hidden flex flex-col justify-between cc-hover-card"
              >
                {ev.bannerUrl && (
                  <div className="relative h-44 bg-muted overflow-hidden">
                    <SafeImage
                      src={ev.bannerUrl}
                      alt={ev.title}
                      className="w-full h-full object-cover"
                      onClick={() => setLightbox({ url: ev.bannerUrl, title: ev.title })}
                    />
                  </div>
                )}

                <div className="p-5 flex-1">
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex gap-3 items-center">
                      <div
                        className="w-12 h-12 rounded-xl flex flex-col items-center justify-center flex-none text-white shadow-xs"
                        style={{ background: avatarColor(ev.title) }}
                      >
                        <span className="font-mono text-[9px] uppercase font-bold tracking-widest opacity-90">
                          {ev.date.split(" ")[1] || "EVT"}
                        </span>
                        <span className="font-display font-black text-base leading-none">
                          {ev.date.split(" ")[0] || "•"}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-base text-foreground leading-snug">
                          {ev.title}
                        </h3>
                        <div className="text-xs text-muted-foreground mt-0.5">
                          Hosted by <span className="font-semibold text-foreground/85">{ev.host}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-full bg-muted border border-border text-foreground flex-none">
                        {ev.fee || "Free"}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(ev._id)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-[#FD1D1D] hover:bg-[#FD1D1D]/10"
                          title="Delete event"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-muted-foreground mt-3 leading-relaxed">{ev.desc}</p>

                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-3 font-medium flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin size={12} className="text-[#E1306C]" /> {ev.venue}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} /> {ev.time}
                    </span>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border/60">
                    <div className="flex justify-between text-[11px] text-muted-foreground font-mono mb-1.5">
                      <span>{regCount} of {ev.cap} registered</span>
                      <span className="font-bold text-foreground">{pct}% full</span>
                    </div>
                    <div className="cc-progress-bar">
                      <div className="cc-progress-fill" style={{ width: `${Math.min(100, pct)}%` }} />
                    </div>
                  </div>

                  {(ev.tags || []).length > 0 && (
                    <div className="flex gap-1.5 flex-wrap mt-3.5">
                      {ev.tags.map((t) => (
                        <Badge key={t} variant="secondary" className="text-[10px]">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 pt-3 bg-muted/25 border-t border-border/60 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-muted-foreground font-mono">
                    {registered ? "✓ Registered" : full ? "Capacity reached" : "Open for RSVP"}
                  </span>
                  <Button
                    disabled={!registered && full}
                    variant={registered ? "destructive" : "default"}
                    size="sm"
                    className="text-xs px-4"
                    onClick={() => toggleRegister(ev)}
                  >
                    {registered ? "Cancel RSVP" : full ? "Full" : "Register Now"}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
