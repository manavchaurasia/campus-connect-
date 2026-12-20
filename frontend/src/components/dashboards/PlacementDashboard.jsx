import React, { useState, useEffect, useCallback } from "react";
import { MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiGetDashboardStats, apiGetUsers, apiStartThread } from "@/api";
import SectionHead from "../shared/SectionHead";
import UserAvatar from "../shared/UserAvatar";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";

export default function PlacementDashboard({ me, toast, setView, onOpenThread }) {
  const [stats, setStats] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    const [sRes, uRes] = await Promise.all([
      apiGetDashboardStats(),
      apiGetUsers({ role: "student", limit: 8 }),
    ]);

    if (sRes?.success) setStats(sRes.data);
    if (uRes?.success) {
      setStudents(uRes.data || []);
    } else {
      setError(uRes?.message || "Failed to load placement console");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function contactStudent(id) {
    const res = await apiStartThread(id);
    if (res?.success && res.data) {
      onOpenThread?.(res.data._id);
      setView("messages");
    } else {
      toast(res?.message || "Could not start thread");
    }
  }

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Corporate Relations"
        title="Placement Cell Control Room"
        sub="Live recruitment metrics, active drives, and student skill profiles directly from MongoDB."
        action={
          <Button size="sm" onClick={() => setView("placement")}>
            Manage Open Drives
          </Button>
        }
      />

      <div className="cc-briefing-strip">
        <div className="cc-briefing-primary">
          <div>
            <span className="font-mono text-[10px] uppercase font-bold text-[#E1306C] tracking-wider block mb-1">
              RECRUITMENT TELEMETRY
            </span>
            <div className="font-display text-3xl font-black text-foreground">
              {stats?.jobs?.totalApplications ?? 0} Applications
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {stats?.jobs?.selectedApplications ?? 0} Selected · {stats?.users?.roles?.student ?? 0} Student Profiles
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 text-xs font-mono text-muted-foreground">
            Placement Officers: {stats?.users?.roles?.placement ?? 0}
          </div>
        </div>

        <div className="cc-briefing-secondary">
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Active Drives</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">
              {stats?.jobs?.active ?? 0} Open
            </div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Peak CTC</div>
            <div className="font-display text-2xl font-black ig-gradient-text mt-0.5">
              {stats?.jobs?.peakCtcLpa ? `₹${stats.jobs.peakCtcLpa} LPA` : "—"}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Avg CTC</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">
              {stats?.jobs?.avgCtcLpa ? `₹${stats.jobs.avgCtcLpa} LPA` : "—"}
            </div>
          </div>
        </div>
      </div>

      <Card className="rounded-2xl border border-border shadow-xs p-5">
        <div className="flex justify-between items-center mb-3">
          <div className="font-display font-bold text-sm text-foreground">Recent Student Talent Profiles</div>
          <Button variant="ghost" size="sm" className="text-xs" onClick={() => setView("skill")}>
            View All →
          </Button>
        </div>

        {loading ? (
          <LoadingState label="Loading student profiles..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : students.length === 0 ? (
          <Empty title="No student profiles found">No student records exist in MongoDB yet.</Empty>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {students.map((s) => (
              <div
                key={s._id}
                className="p-3 rounded-xl border border-border bg-muted/20 flex justify-between items-center gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar name={s.name} src={s.profilePicture} size={36} />
                  <div className="min-w-0">
                    <div className="font-bold text-xs text-foreground truncate">{s.name}</div>
                    <div className="font-mono text-[10px] text-muted-foreground truncate">
                      {s.roll ? `#${s.roll} · ` : ""}{s.dept}
                    </div>
                    <div className="flex gap-1 flex-wrap mt-1">
                      {(s.skills || []).slice(0, 3).map((sk) => (
                        <Badge key={sk} variant="outline" className="text-[9px] px-1.5 py-0">
                          {sk}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </div>
                {String(s._id) !== String(me?._id || me?.id) && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-[11px] h-7 gap-1 flex-none"
                    onClick={() => contactStudent(s._id)}
                  >
                    <MessageSquare size={11} /> Message
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
