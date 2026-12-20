import React, { useState, useEffect, useCallback } from "react";
import { Award, CheckCircle2, MessageSquare, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiGetUsers, apiStartThread } from "@/api";
import SectionHead from "../shared/SectionHead";
import UserAvatar from "../shared/UserAvatar";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";

export default function SkillDiscovery({ me, onNavigate, onOpenThread, toast }) {
  const [skillFilter, setSkillFilter] = useState("");
  const [students, setStudents] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStudents = useCallback(async (targetPage = 1) => {
    setLoading(true);
    setError("");
    const res = await apiGetUsers({
      role: "student",
      page: targetPage,
      limit: 18,
      skill: skillFilter.trim() || undefined,
    });
    if (res?.success) {
      setStudents(res.data || []);
      setPage(res.page || targetPage);
      setTotalPages(res.totalPages || 1);
      setTotal(res.total || 0);
    } else {
      setError(res?.message || "Failed to load student skill profiles");
    }
    setLoading(false);
  }, [skillFilter]);

  useEffect(() => {
    const timer = setTimeout(() => loadStudents(1), 220);
    return () => clearTimeout(timer);
  }, [loadStudents]);

  async function contactStudent(studentId) {
    const res = await apiStartThread(studentId);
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
        eyebrow="Talent & Skill Matrix"
        title="Skill Discovery"
        sub={`Search ${total} verified student dossiers by technical skill for research, hackathons, and placements.`}
      />

      <div className="relative max-w-md">
        <Award size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#E1306C]" />
        <Input
          className="pl-10 h-10"
          placeholder="Filter by skill (e.g. React, Python, Docker, Spring Boot)…"
          value={skillFilter}
          onChange={(e) => setSkillFilter(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingState label="Fetching skill profiles from MongoDB..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadStudents(page)} />
      ) : students.length === 0 ? (
        <Empty title="No matching student profiles">
          No students matched that skill filter. Try searching a broader skill keyword.
        </Empty>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {students.map((s) => (
              <Card key={s._id} className="cc-hover-card p-5 rounded-2xl flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <UserAvatar name={s.name} src={s.profilePicture} size={46} ring />
                    {s.verified && (
                      <Badge variant="success" className="text-[10px] gap-1">
                        <CheckCircle2 size={10} /> Verified
                      </Badge>
                    )}
                  </div>
                  <div className="font-display font-bold text-base text-foreground mt-3">{s.name}</div>
                  <div className="font-mono text-xs text-muted-foreground">
                    {s.roll ? `Roll #${s.roll} · ` : ""}{s.dept}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                    {s.bio || "CampusConnect verified student profile."}
                  </p>

                  <div className="flex gap-1.5 flex-wrap mt-3">
                    {(s.skills || []).map((sk) => (
                      <Badge key={sk} variant="outline" className="text-[10px] px-2 py-0.5">
                        {sk}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-4 mt-4 border-t border-border/60 flex items-center justify-between text-xs">
                  <span className="font-mono text-muted-foreground truncate max-w-[160px]">{s.dept}</span>
                  {String(s._id) !== String(myId) && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2.5 text-xs font-bold text-[#E1306C] gap-1"
                      onClick={() => contactStudent(s._id)}
                    >
                      <MessageSquare size={12} />
                      Contact
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-4 border-t border-border">
              <div className="text-xs text-muted-foreground font-mono">
                Page {page} of {totalPages} ({total} students)
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => loadStudents(page - 1)}>
                  <ChevronLeft size={14} /> Prev
                </Button>
                <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => loadStudents(page + 1)}>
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
