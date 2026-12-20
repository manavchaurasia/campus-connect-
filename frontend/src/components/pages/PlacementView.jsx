import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { avatarColor } from "@/utils";
import {
  apiGetJobs,
  apiGetMyApplications,
  apiCreateJob,
  apiDeleteJob,
  apiApplyJob,
  apiGetDashboardStats,
} from "@/api";
import SectionHead from "../shared/SectionHead";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";

const CAN_POST_JOB_ROLES = ["placement", "admin"];

export default function PlacementView({ me, toast }) {
  const [jobs, setJobs] = useState([]);
  const [myApplicationIds, setMyApplicationIds] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [applyingJob, setApplyingJob] = useState(null);
  const [applyForm, setApplyForm] = useState({ cgpa: "", resumeUrl: "" });

  const [form, setForm] = useState({
    company: "",
    role: "",
    ctc: "",
    type: "Full-time",
    deadline: "",
    location: "",
    criteria: "",
    description: "",
  });

  const canPost = CAN_POST_JOB_ROLES.includes(me?.role);
  const myId = me?._id || me?.id;

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    const [jRes, aRes, sRes] = await Promise.all([
      apiGetJobs({ limit: 30 }),
      apiGetMyApplications(),
      apiGetDashboardStats(),
    ]);

    if (jRes?.success) {
      setJobs(jRes.data || []);
    } else {
      setError(jRes?.message || "Failed to load placement drives");
    }

    if (aRes?.success) {
      const ids = (aRes.data || []).map((a) => a.job?._id || a.job).filter(Boolean);
      setMyApplicationIds(ids.map(String));
    }

    if (sRes?.success) {
      setStats(sRes.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim() || !form.ctc.trim() || !form.deadline.trim()) {
      toast("Company, role, CTC, and deadline are required.");
      return;
    }

    setSubmitting(true);
    const res = await apiCreateJob({
      company: form.company.trim(),
      role: form.role.trim(),
      ctc: form.ctc.trim(),
      type: form.type,
      deadline: form.deadline.trim(),
      location: form.location.trim() || "On-Campus / Hybrid",
      criteria: form.criteria.trim(),
      description: form.description.trim(),
    });
    setSubmitting(false);

    if (!res?.success) {
      toast(res?.message || "Could not post placement drive");
      return;
    }

    setForm({
      company: "",
      role: "",
      ctc: "",
      type: "Full-time",
      deadline: "",
      location: "",
      criteria: "",
      description: "",
    });
    setShowForm(false);
    toast("Placement drive published");
    loadData();
  }

  async function handleApplySubmit(e) {
    e.preventDefault();
    if (!applyingJob) return;
    const res = await apiApplyJob(applyingJob._id, {
      cgpa: Number(applyForm.cgpa) || 0,
      resumeUrl: applyForm.resumeUrl.trim(),
    });
    if (res?.success) {
      setMyApplicationIds((prev) => [...prev, String(applyingJob._id)]);
      setJobs((prev) =>
        prev.map((j) =>
          j._id === applyingJob._id ? { ...j, applicantsCount: res.applicantsCount } : j
        )
      );
      toast(`Application submitted to ${applyingJob.company}`);
      setApplyingJob(null);
      setApplyForm({ cgpa: "", resumeUrl: "" });
    } else {
      toast(res?.message || "Could not submit application");
    }
  }

  async function handleDelete(jobId) {
    const res = await apiDeleteJob(jobId);
    if (res?.success) {
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      toast("Placement drive removed");
    } else {
      toast(res?.message || "Not authorized to remove drive");
    }
  }

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Career & Training Directorate"
        title="Placement Hub & Drives"
        sub="Live campus recruitment drives, internships, and application tracking synced with MongoDB."
        action={
          canPost && (
            <Button size="sm" className="gap-1.5" onClick={() => setShowForm((s) => !s)}>
              {showForm ? <X size={14} /> : <Plus size={14} />}
              <span>{showForm ? "Cancel" : "Post Drive"}</span>
            </Button>
          )
        }
      />

      {/* Real MongoDB Briefing Strip */}
      <div className="cc-briefing-strip">
        <div className="cc-briefing-primary">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="font-mono text-[10px] uppercase font-bold text-[#E1306C] tracking-wider">
                LIVE PLACEMENT TELEMETRY
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>
            <div className="font-display text-3xl font-black text-foreground">
              {stats?.jobs?.totalApplications ?? 0} Applications
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Across {stats?.jobs?.active ?? 0} active drives · {stats?.users?.roles?.student ?? 0} registered students
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 flex items-center gap-3 text-xs font-mono text-muted-foreground">
            <span>Selected: {stats?.jobs?.selectedApplications ?? 0}</span>
            <span>·</span>
            <span className="text-[#E1306C] font-bold">My Applications: {myApplicationIds.length}</span>
          </div>
        </div>

        <div className="cc-briefing-secondary">
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Open Drives</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">
              {stats?.jobs?.active ?? jobs.length}
            </div>
            <div className="text-[11px] text-muted-foreground">Active in DB</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Peak CTC</div>
            <div className="font-display text-2xl font-black ig-gradient-text mt-0.5">
              {stats?.jobs?.peakCtcLpa ? `₹${stats.jobs.peakCtcLpa} LPA` : "—"}
            </div>
            <div className="text-[11px] text-muted-foreground">From active drives</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Avg CTC</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">
              {stats?.jobs?.avgCtcLpa ? `₹${stats.jobs.avgCtcLpa} LPA` : "—"}
            </div>
            <div className="text-[11px] text-muted-foreground">Parsed from DB</div>
          </div>
        </div>
      </div>

      {showForm && canPost && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-[#E1306C]/35 shadow-ig-card bg-card">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="font-display font-bold text-lg text-foreground">Post New Placement / Internship Drive</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input required placeholder="Company Name" value={form.company} onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))} />
              <Input required placeholder="Role / Designation" value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input required placeholder="Package / CTC (e.g. ₹7.5 LPA)" value={form.ctc} onChange={(e) => setForm((f) => ({ ...f, ctc: e.target.value }))} />
              <select className="cc-select" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
                <option>Full-time</option>
                <option>Internship</option>
                <option>Internship+PPO</option>
                <option>Part-time</option>
              </select>
              <Input required placeholder="Deadline (e.g. 28 Dec 2026)" value={form.deadline} onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input placeholder="Location (e.g. Mumbai / Hybrid)" value={form.location} onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))} />
              <Input placeholder="Eligibility criteria" value={form.criteria} onChange={(e) => setForm((f) => ({ ...f, criteria: e.target.value }))} />
            </div>
            <textarea
              className="cc-textarea"
              placeholder="Job description & selection process…"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
            <Button type="submit" disabled={submitting} className="font-bold">
              {submitting ? "Posting..." : "Publish Placement Drive"}
            </Button>
          </form>
        </Card>
      )}

      {applyingJob && (
        <Card className="cc-rise p-5 rounded-2xl border-2 border-[#E1306C]/35 bg-card shadow-ig-card">
          <form onSubmit={handleApplySubmit} className="space-y-3">
            <div className="flex justify-between items-center">
              <div className="font-display font-bold text-base">
                Apply to {applyingJob.company} — {applyingJob.role}
              </div>
              <button type="button" onClick={() => setApplyingJob(null)} className="text-muted-foreground hover:text-foreground">
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                type="number"
                step="0.01"
                min="0"
                max="10"
                placeholder="Current CGPA (optional)"
                value={applyForm.cgpa}
                onChange={(e) => setApplyForm((a) => ({ ...a, cgpa: e.target.value }))}
              />
              <Input
                type="url"
                placeholder="Resume URL (optional)"
                value={applyForm.resumeUrl}
                onChange={(e) => setApplyForm((a) => ({ ...a, resumeUrl: e.target.value }))}
              />
            </div>
            <Button type="submit" size="sm" className="font-bold">
              Confirm & Submit Application
            </Button>
          </form>
        </Card>
      )}

      {loading ? (
        <LoadingState label="Loading placement drives..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadData} />
      ) : jobs.length === 0 ? (
        <Empty title="No active placement drives">
          {canPost
            ? "Publish the first placement drive using the Post Drive button."
            : "No corporate recruitment drives are currently open."}
        </Empty>
      ) : (
        <div className="space-y-3.5">
          {jobs.map((j) => {
            const applied = myApplicationIds.includes(String(j._id));
            const postedId = j.postedBy?._id || j.postedBy;
            const canDelete = canPost && (String(postedId) === String(myId) || me?.role === "admin");

            return (
              <Card
                key={j._id}
                className="p-5 rounded-2xl border border-border cc-hover-card flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4"
              >
                <div className="flex gap-4 items-start">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center font-display font-black text-white text-base shadow-xs flex-none"
                    style={{ background: avatarColor(j.company) }}
                  >
                    {j.company?.[0]?.toUpperCase() || "C"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-display font-bold text-base text-foreground">{j.company}</h3>
                      <Badge variant="secondary" className="text-[10px]">{j.type}</Badge>
                      {applied && <Badge variant="success" className="text-[10px]">Applied ✓</Badge>}
                    </div>
                    <div className="text-sm font-semibold text-foreground/90 mt-0.5">{j.role}</div>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1.5 flex-wrap">
                      <span>Deadline: <strong className="text-foreground">{j.deadline}</strong></span>
                      <span>·</span>
                      <span>{j.applicantsCount || 0} applicants</span>
                      <span>·</span>
                      <span>{j.location || "On-Campus"}</span>
                    </div>
                    {j.criteria && (
                      <div className="text-[11px] text-muted-foreground mt-1">Eligibility: {j.criteria}</div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-3 sm:pt-0 border-border/60">
                  <div className="text-left sm:text-right">
                    <div className="font-mono text-[10px] uppercase text-muted-foreground">Compensation</div>
                    <div className="font-display font-black text-lg ig-gradient-text">{j.ctc}</div>
                  </div>

                  <Button
                    disabled={applied}
                    variant={applied ? "outline" : "default"}
                    size="sm"
                    className={cn("px-5 text-xs h-9", applied && "border-emerald-500/40 text-emerald-600 dark:text-emerald-400")}
                    onClick={() => setApplyingJob(j)}
                  >
                    {applied ? "Applied" : "Apply Now"}
                  </Button>

                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(j._id)}
                      className="p-2 rounded-lg text-muted-foreground hover:text-[#FD1D1D] hover:bg-[#FD1D1D]/10"
                      title="Remove drive"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
