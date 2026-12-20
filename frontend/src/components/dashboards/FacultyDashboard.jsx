import React, { useState, useEffect, useCallback } from "react";
import { Send, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { formatRelativeTime } from "@/utils";
import { apiGetDashboardStats, apiGetPosts, apiCreatePost } from "@/api";
import SectionHead from "../shared/SectionHead";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";
import ImageUploadField from "../shared/ImageUploadField";
import SafeImage from "../shared/SafeImage";

export default function FacultyDashboard({ me, toast, setView }) {
  const [stats, setStats] = useState(null);
  const [circulars, setCirculars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [noticeText, setNoticeText] = useState("");
  const [noticeTag, setNoticeTag] = useState("Announcement");
  const [refCode, setRefCode] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [publishing, setPublishing] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    const [sRes, pRes] = await Promise.all([
      apiGetDashboardStats(),
      apiGetPosts({ role: "faculty", limit: 10 }),
    ]);

    if (sRes?.success) setStats(sRes.data);
    if (pRes?.success) {
      setCirculars(pRes.data || []);
    } else {
      setError(pRes?.message || "Failed to load faculty console data");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function publishCircular(e) {
    e.preventDefault();
    if (!noticeText.trim()) {
      toast("Please write notice or assignment details.");
      return;
    }

    setPublishing(true);
    const res = await apiCreatePost({
      text: noticeText.trim(),
      tag: noticeTag,
      refCode: refCode.trim(),
      images: attachments,
    });
    setPublishing(false);

    if (res?.success) {
      setNoticeText("");
      setRefCode("");
      setAttachments([]);
      toast(`${noticeTag} published to MongoDB feed`);
      loadData();
    } else {
      toast(res?.message || "Could not publish circular");
    }
  }

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Faculty Directorate"
        title="Faculty Academic Console"
        sub="Publish official academic circulars and assignment attachments directly to students."
        action={
          <Button variant="outline" size="sm" onClick={() => setView("home")}>
            Open Campus Feed
          </Button>
        }
      />

      <div className="cc-briefing-strip">
        <div className="cc-briefing-primary">
          <div>
            <span className="font-mono text-[10px] uppercase font-bold text-[#E1306C] tracking-wider block mb-1">
              FACULTY WORKSPACE
            </span>
            <div className="font-display text-3xl font-black text-foreground">
              {stats?.users?.roles?.student ?? 0} Students
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {me?.dept || "Academic Department"} · Active on CampusConnect
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 text-xs font-mono text-muted-foreground">
            Faculty Members: {stats?.users?.roles?.faculty ?? 0}
          </div>
        </div>

        <div className="cc-briefing-secondary">
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Total Posts</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">{stats?.posts ?? 0}</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Active Projects</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">{stats?.projects ?? 0}</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Campus Events</div>
            <div className="font-display text-2xl font-black ig-gradient-text mt-0.5">{stats?.events ?? 0}</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card className="p-5 rounded-2xl border border-border shadow-xs">
          <form onSubmit={publishCircular} className="space-y-3.5">
            <div className="font-display font-bold text-base text-foreground">
              Publish Circular or Assignment Attachment
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <select
                className="cc-select h-9"
                value={noticeTag}
                onChange={(e) => setNoticeTag(e.target.value)}
              >
                <option value="Announcement">Announcement</option>
                <option value="Assignment">Assignment</option>
              </select>
              <Input
                placeholder="Ref Code (optional, e.g. IT/2026/01)"
                value={refCode}
                onChange={(e) => setRefCode(e.target.value)}
                className="h-9"
              />
            </div>
            <textarea
              required
              className="cc-textarea"
              placeholder="Write circular details, exam timings, or assignment instructions…"
              value={noticeText}
              onChange={(e) => setNoticeText(e.target.value)}
            />
            <ImageUploadField
              folder="assignments"
              label="Attach Diagram / Schedule Sheet (Optional)"
              multiple
              maxFiles={4}
              value={attachments}
              onChange={setAttachments}
              onError={(m) => toast(m)}
              compact
            />
            <Button type="submit" disabled={publishing} size="sm" className="gap-1.5 font-bold">
              <Send size={13} />
              <span>{publishing ? "Publishing..." : `Publish ${noticeTag}`}</span>
            </Button>
          </form>
        </Card>

        <Card className="p-5 rounded-2xl border border-border shadow-xs space-y-3">
          <div className="font-display font-bold text-base text-foreground">Recent Faculty Circulars</div>
          {loading ? (
            <LoadingState label="Loading circulars..." />
          ) : error ? (
            <ErrorState message={error} onRetry={loadData} />
          ) : circulars.length === 0 ? (
            <Empty title="No circulars yet" icon={FileText}>
              Use the form on the left to publish your first faculty announcement or assignment.
            </Empty>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {circulars.map((c) => (
                <div key={c._id} className="p-3.5 rounded-xl border border-border bg-muted/25 space-y-2">
                  <div className="flex justify-between items-center gap-2">
                    <span className="font-semibold text-xs text-foreground">{c.authorName}</span>
                    <Badge variant="faculty" className="text-[10px]">{c.tag}</Badge>
                  </div>
                  <p className="text-xs text-foreground/90 leading-relaxed">{c.text}</p>
                  {(c.images || []).length > 0 && (
                    <div className="flex gap-2 flex-wrap">
                      {c.images.map((img, i) => (
                        <SafeImage key={i} src={img.url} alt="Attachment" className="w-16 h-16 rounded-lg object-cover border border-border" />
                      ))}
                    </div>
                  )}
                  <div className="text-[10px] font-mono text-muted-foreground">
                    {c.refCode ? `${c.refCode} · ` : ""}{formatRelativeTime(c.createdAt)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
