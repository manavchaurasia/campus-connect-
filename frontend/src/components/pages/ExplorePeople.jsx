import React, { useState, useEffect, useCallback } from "react";
import { Search as SearchIcon, CheckCircle2, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { apiGetUsers, apiGetUserById, apiStartThread } from "@/api";
import { ROLE_META } from "@/constants";
import SectionHead from "../shared/SectionHead";
import UserAvatar from "../shared/UserAvatar";
import RoleBadge from "../shared/RoleBadge";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";

export default function ExplorePeople({ me, onNavigate, onOpenThread, toast }) {
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDetail, setSelectedDetail] = useState(null);

  const loadDirectory = useCallback(async (targetPage = 1) => {
    setLoading(true);
    setError("");
    const res = await apiGetUsers({
      page: targetPage,
      limit: 18,
      role: roleFilter !== "all" ? roleFilter : undefined,
      q: q.trim() || undefined,
    });
    if (res?.success) {
      setUsers(res.data || []);
      setPage(res.page || targetPage);
      setTotalPages(res.totalPages || 1);
      setTotal(res.total || 0);
    } else {
      setError(res?.message || "Failed to load directory");
    }
    setLoading(false);
  }, [roleFilter, q]);

  useEffect(() => {
    const timer = setTimeout(() => loadDirectory(1), 220);
    return () => clearTimeout(timer);
  }, [loadDirectory]);

  async function inspectUser(userId) {
    const res = await apiGetUserById(userId);
    if (res?.success) {
      setSelectedDetail(res.data);
    } else {
      toast(res?.message || "Could not load user profile");
    }
  }

  async function messageUser(userId) {
    const res = await apiStartThread(userId);
    if (res?.success && res.data) {
      onOpenThread?.(res.data._id);
      onNavigate("messages");
    } else {
      toast(res?.message || "Could not start conversation");
    }
  }

  const myId = me?._id || me?.id;

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Institutional Directory"
        title="Campus Directory"
        sub={`Browse ${total} verified students, faculty, clubs, placement officers, and admins stored in MongoDB.`}
        action={
          selectedDetail && (
            <Button variant="outline" size="sm" onClick={() => setSelectedDetail(null)}>
              ← Close Dossier
            </Button>
          )
        }
      />

      <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
        <div className="relative flex-1 max-w-md">
          <SearchIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-10 h-10"
            placeholder="Search by name, roll/ID, department, or skill…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {["all", ...Object.keys(ROLE_META)].map((rk) => (
            <button
              key={rk}
              type="button"
              onClick={() => setRoleFilter(rk)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-semibold transition-all border capitalize",
                roleFilter === rk
                  ? "ig-gradient text-white border-transparent shadow-xs"
                  : "bg-card text-muted-foreground border-border hover:text-foreground"
              )}
            >
              {rk === "all" ? "All Roles" : ROLE_META[rk].label}
            </button>
          ))}
        </div>
      </div>

      {selectedDetail && (
        <Card className="cc-rise border-2 border-[#E1306C]/35 rounded-2xl shadow-ig-card p-6 bg-card">
          <div className="flex justify-between items-start gap-4 flex-wrap">
            <div className="flex gap-4 items-center">
              <UserAvatar
                name={selectedDetail.user.name}
                src={selectedDetail.user.profilePicture}
                size={64}
                ring
              />
              <div>
                <div className="flex items-center gap-2 font-display font-bold text-xl text-foreground flex-wrap">
                  <span>{selectedDetail.user.name}</span>
                  <RoleBadge role={selectedDetail.user.role} />
                  {selectedDetail.user.verified && (
                    <Badge variant="success" className="text-[10px] gap-1">
                      <CheckCircle2 size={11} /> Verified
                    </Badge>
                  )}
                </div>
                <div className="font-mono text-xs text-muted-foreground mt-1">
                  {selectedDetail.user.roll ? `ID #${selectedDetail.user.roll} · ` : ""}
                  {selectedDetail.user.dept} · {selectedDetail.user.college}
                </div>
                <div className="font-mono text-xs text-[#E1306C] mt-0.5">{selectedDetail.user.email}</div>
              </div>
            </div>

            <div className="flex gap-2">
              {String(selectedDetail.user._id) !== String(myId) && (
                <Button size="sm" className="gap-1.5 text-xs" onClick={() => messageUser(selectedDetail.user._id)}>
                  <MessageSquare size={13} />
                  Message
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={() => setSelectedDetail(null)}>
                Close
              </Button>
            </div>
          </div>

          {selectedDetail.user.bio && (
            <p className="mt-4 text-sm leading-relaxed text-foreground bg-muted/40 p-3.5 rounded-xl border border-border/60">
              {selectedDetail.user.bio}
            </p>
          )}

          {(selectedDetail.user.skills || []).length > 0 && (
            <div className="mt-4">
              <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">
                Skills & Areas
              </div>
              <div className="flex gap-1.5 flex-wrap">
                {selectedDetail.user.skills.map((sk) => (
                  <Badge key={sk} variant="outline" className="text-xs px-2.5 py-1">
                    {sk}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5 pt-4 border-t border-border">
            <div className="font-display font-bold text-sm mb-3">
              Projects ({selectedDetail.projects?.length || 0}) · Posts ({selectedDetail.postsCount || 0})
            </div>
            {(selectedDetail.projects || []).length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {selectedDetail.projects.map((pr) => (
                  <Card key={pr._id} className="p-3.5 rounded-xl border border-border">
                    <div className="font-bold text-sm text-foreground">{pr.title}</div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{pr.desc}</p>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">No projects listed for this member yet.</div>
            )}
          </div>
        </Card>
      )}

      {loading ? (
        <LoadingState label="Querying MongoDB user directory..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadDirectory(page)} />
      ) : users.length === 0 ? (
        <Empty title="No matching members">
          Try clearing filters or adjusting your search query.
        </Empty>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map((u) => (
              <Card
                key={u._id}
                className="cc-hover-card p-4 rounded-2xl cursor-pointer flex gap-3.5 items-start"
                onClick={() => inspectUser(u._id)}
              >
                <UserAvatar name={u.name} src={u.profilePicture} size={46} ring />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 font-display font-bold text-sm text-foreground truncate">
                    <span className="truncate">{u.name}</span>
                    {u.verified && <CheckCircle2 size={13} className="text-emerald-500 flex-none" />}
                  </div>
                  <div className="font-mono text-[11px] text-muted-foreground mt-0.5 truncate">
                    {u.roll ? `#${u.roll} · ` : ""}{u.dept || "Campus"}
                  </div>
                  <div className="mt-1.5">
                    <RoleBadge role={u.role} />
                  </div>
                  {(u.skills || []).length > 0 && (
                    <div className="flex gap-1 flex-wrap mt-2.5">
                      {u.skills.slice(0, 3).map((sk) => (
                        <Badge key={sk} variant="outline" className="text-[10px] px-2 py-0">
                          {sk}
                        </Badge>
                      ))}
                      {u.skills.length > 3 && (
                        <span className="text-[10px] text-muted-foreground font-mono self-center">
                          +{u.skills.length - 3}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div className="text-xs text-muted-foreground font-mono">
                Page {page} of {totalPages} ({total} total users)
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => loadDirectory(page - 1)}
                  className="gap-1 text-xs"
                >
                  <ChevronLeft size={14} /> Prev
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => loadDirectory(page + 1)}
                  className="gap-1 text-xs"
                >
                  Next <ChevronRight size={14} />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
