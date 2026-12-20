import React, { useState, useEffect, useCallback } from "react";
import { Search, ChevronLeft, ChevronRight, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  apiGetDashboardStats,
  apiGetUsers,
  apiUpdateUserStatus,
  apiGetModerationReports,
  apiUpdateReportStatus,
} from "@/api";
import SectionHead from "../shared/SectionHead";
import UserAvatar from "../shared/UserAvatar";
import RoleBadge from "../shared/RoleBadge";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";

export default function AdminDashboard({ me, toast }) {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [reports, setReports] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [roleFilter, setRoleFilter] = useState("all");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadConsole = useCallback(async (targetPage = 1) => {
    setLoading(true);
    setError("");
    const [sRes, uRes, mRes] = await Promise.all([
      apiGetDashboardStats(),
      apiGetUsers({
        page: targetPage,
        limit: 12,
        role: roleFilter !== "all" ? roleFilter : undefined,
        q: q.trim() || undefined,
      }),
      apiGetModerationReports(),
    ]);

    if (sRes?.success) setStats(sRes.data);
    if (uRes?.success) {
      setUsers(uRes.data || []);
      setPage(uRes.page || targetPage);
      setTotalPages(uRes.totalPages || 1);
      setTotalUsers(uRes.total || 0);
    } else {
      setError(uRes?.message || "Failed to load admin console");
    }

    if (mRes?.success) {
      setReports(mRes.data || []);
    }
    setLoading(false);
  }, [roleFilter, q]);

  useEffect(() => {
    const timer = setTimeout(() => loadConsole(1), 200);
    return () => clearTimeout(timer);
  }, [loadConsole]);

  async function cycleUserStatus(user) {
    if (String(user._id) === String(me?._id || me?.id)) {
      toast("Cannot change status of your own active admin account.");
      return;
    }
    const nextStatus = user.status === "flagged" ? "active" : "flagged";
    const res = await apiUpdateUserStatus(user._id, { status: nextStatus });
    if (res?.success) {
      setUsers((prev) => prev.map((u) => (u._id === user._id ? res.data : u)));
      toast(`${user.name} marked ${nextStatus}`);
    } else {
      toast(res?.message || "Could not update user status");
    }
  }

  async function resolveReport(reportId, status) {
    const res = await apiUpdateReportStatus(reportId, {
      status,
      actionTaken: status === "dismissed" ? "Dismissed by admin" : "Reviewed and cleared",
    });
    if (res?.success) {
      setReports((prev) => prev.map((r) => (r._id === reportId ? res.data : r)));
      toast(`Report marked ${status}`);
    } else {
      toast(res?.message || "Could not update report");
    }
  }

  const roles = stats?.users?.roles || {};

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="System Governance"
        title="Administrator Console"
        sub="Live MongoDB collection telemetry, user compliance auditing, and moderation queue."
      />

      {/* Live DB Telemetry */}
      <div className="cc-briefing-strip">
        <div className="cc-briefing-primary">
          <div>
            <span className="font-mono text-[10px] uppercase font-bold text-[#E1306C] tracking-wider block mb-1">
              MONGODB TELEMETRY
            </span>
            <div className="font-display text-3xl font-black text-foreground">
              {stats?.users?.total ?? 0} Users
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Students: {roles.student ?? 0} · Faculty: {roles.faculty ?? 0} · Clubs: {roles.club ?? 0} · Placement: {roles.placement ?? 0} · Admin: {roles.admin ?? 0}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 text-xs font-mono text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>MongoDB Single Source of Truth Active</span>
          </div>
        </div>

        <div className="cc-briefing-secondary">
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Pending Reports</div>
            <div className="font-display text-2xl font-black text-[#FD1D1D] mt-0.5">
              {stats?.pendingReports ?? 0}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Posts / Events</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">
              {stats?.posts ?? 0} / {stats?.events ?? 0}
            </div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Gallery / Market</div>
            <div className="font-display text-2xl font-black ig-gradient-text mt-0.5">
              {stats?.gallery ?? 0} / {stats?.market ?? 0}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* User Registry Audit */}
        <Card className="p-5 rounded-2xl border border-border shadow-xs space-y-4">
          <div className="flex justify-between items-center gap-2 flex-wrap">
            <div className="font-display font-bold text-sm text-foreground">
              User Registry ({totalUsers})
            </div>
            <select
              className="cc-select h-8 w-36 text-xs"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="all">All Roles</option>
              <option value="student">Students</option>
              <option value="faculty">Faculty</option>
              <option value="club">Clubs</option>
              <option value="placement">Placement</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search users by name, email, or roll..."
              className="pl-8 h-9 text-xs"
            />
          </div>

          {loading ? (
            <LoadingState label="Loading user registry..." />
          ) : error ? (
            <ErrorState message={error} onRetry={() => loadConsole(page)} />
          ) : users.length === 0 ? (
            <Empty title="No matching users">Adjust search or role filter.</Empty>
          ) : (
            <>
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {users.map((u) => (
                  <div
                    key={u._id}
                    className="flex justify-between items-center py-2 border-b border-border/60 last:border-0 text-xs gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar name={u.name} src={u.profilePicture} size={30} />
                      <div className="min-w-0">
                        <div className="font-semibold text-foreground truncate flex items-center gap-1.5">
                          <span className="truncate">{u.name}</span>
                          <RoleBadge role={u.role} />
                        </div>
                        <div className="font-mono text-[10px] text-muted-foreground truncate">
                          {u.roll ? `#${u.roll} · ` : ""}{u.email}
                        </div>
                      </div>
                    </div>

                    <Button
                      variant={u.status === "flagged" ? "destructive" : "outline"}
                      size="sm"
                      className="text-[11px] h-7 px-2.5 flex-none"
                      onClick={() => cycleUserStatus(u)}
                    >
                      {u.status === "flagged" ? "Flagged" : "Audit"}
                    </Button>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-2 border-t border-border text-xs">
                  <span className="font-mono text-muted-foreground">
                    {page} / {totalPages}
                  </span>
                  <div className="flex gap-1.5">
                    <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => loadConsole(page - 1)} className="h-7 px-2">
                      <ChevronLeft size={13} />
                    </Button>
                    <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => loadConsole(page + 1)} className="h-7 px-2">
                      <ChevronRight size={13} />
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </Card>

        {/* Moderation Queue */}
        <Card className="p-5 rounded-2xl border border-border shadow-xs space-y-3">
          <div className="font-display font-bold text-sm text-foreground">
            Moderation Queue ({reports.length})
          </div>
          {reports.length === 0 ? (
            <Empty title="Moderation queue is clear" icon={ShieldAlert}>
              No moderation reports have been filed by campus users.
            </Empty>
          ) : (
            <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
              {reports.map((r) => (
                <div
                  key={r._id}
                  className="p-3 rounded-xl border border-border bg-muted/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant={r.status === "pending" ? "warning" : "success"} className="text-[10px] capitalize">
                        {r.status}
                      </Badge>
                      <span className="font-mono text-[10px] text-muted-foreground uppercase">{r.targetType}</span>
                    </div>
                    <div className="text-foreground/95 mt-1">{r.text}</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">
                      Reported by {r.reporterName || r.reportedBy?.name || "Member"}
                    </div>
                  </div>

                  {r.status === "pending" && (
                    <div className="flex gap-1.5 flex-none">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-[11px]"
                        onClick={() => resolveReport(r._id, "reviewed")}
                      >
                        Approve
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-[11px]"
                        onClick={() => resolveReport(r._id, "dismissed")}
                      >
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
