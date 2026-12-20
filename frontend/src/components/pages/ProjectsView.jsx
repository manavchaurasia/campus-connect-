import React, { useState, useEffect, useCallback } from "react";
import { Plus, X, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  apiGetProjects,
  apiCreateProject,
  apiJoinProject,
  apiDeleteProject,
} from "@/api";
import SectionHead from "../shared/SectionHead";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";
import ImageUploadField from "../shared/ImageUploadField";
import SafeImage from "../shared/SafeImage";
import ImageLightbox from "../shared/ImageLightbox";

export default function ProjectsView({ me, toast }) {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  const [form, setForm] = useState({
    title: "",
    need: "",
    desc: "",
    seats: 4,
    githubUrl: "",
    cover: null,
  });

  const myId = me?._id || me?.id;

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await apiGetProjects({ limit: 30 });
    if (res?.success) {
      setProjects(res.data || []);
    } else {
      setError(res?.message || "Failed to load collaboration projects");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.title.trim() || !form.desc.trim()) {
      toast("Title and description are required.");
      return;
    }

    setSubmitting(true);
    const res = await apiCreateProject({
      title: form.title.trim(),
      desc: form.desc.trim(),
      need: form.need.split(",").map((s) => s.trim()).filter(Boolean),
      seats: Number(form.seats) || 4,
      githubUrl: form.githubUrl.trim(),
      coverImage: form.cover?.url || null,
      coverImagePublicId: form.cover?.publicId || null,
    });
    setSubmitting(false);

    if (!res?.success) {
      toast(res?.message || "Could not create project");
      return;
    }

    setForm({ title: "", need: "", desc: "", seats: 4, githubUrl: "", cover: null });
    setShowForm(false);
    toast("Project published to Collaboration Hub");
    loadProjects();
  }

  async function handleJoin(project) {
    const res = await apiJoinProject(project._id);
    if (res?.success) {
      setProjects((prev) => prev.map((p) => (p._id === project._id ? res.data : p)));
      toast(`Joined team for ${project.title}`);
    } else {
      toast(res?.message || "Could not join project");
    }
  }

  async function handleDelete(projectId) {
    const res = await apiDeleteProject(projectId);
    if (res?.success) {
      setProjects((prev) => prev.filter((p) => p._id !== projectId));
      toast("Project deleted");
    } else {
      toast(res?.message || "Not authorized to delete project");
    }
  }

  return (
    <div className="space-y-6">
      <ImageLightbox src={lightbox?.url} title={lightbox?.title} onClose={() => setLightbox(null)} />

      <SectionHead
        eyebrow="Peer Teaming"
        title="Project Collaboration Hub"
        sub="Discover capstones, hackathon teams, and research projects seeking student contributors."
        action={
          <Button size="sm" className="gap-1.5" onClick={() => setShowForm((s) => !s)}>
            {showForm ? <X size={14} /> : <Plus size={14} />}
            <span>{showForm ? "Cancel" : "Post Project"}</span>
          </Button>
        }
      />

      {showForm && (
        <Card className="cc-rise p-6 rounded-2xl border-2 border-[#E1306C]/35 shadow-ig-card bg-card">
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="font-display font-bold text-lg text-foreground">Initiate Team Collaboration</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                required
                placeholder="Project Title"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
              <Input
                placeholder="Repository URL (optional)"
                value={form.githubUrl}
                onChange={(e) => setForm((f) => ({ ...f, githubUrl: e.target.value }))}
              />
            </div>
            <Input
              placeholder="Skills needed (comma separated, e.g. React, Node.js, MongoDB)"
              value={form.need}
              onChange={(e) => setForm((f) => ({ ...f, need: e.target.value }))}
            />
            <textarea
              required
              className="cc-textarea"
              placeholder="Project overview, architecture & collaboration goals…"
              value={form.desc}
              onChange={(e) => setForm((f) => ({ ...f, desc: e.target.value }))}
            />
            <ImageUploadField
              folder="projects"
              label="Project Cover / Preview Image (Optional)"
              value={form.cover}
              onChange={(cover) => setForm((f) => ({ ...f, cover }))}
              onError={(m) => toast(m)}
            />
            <div className="flex gap-3 items-center">
              <Input
                type="number"
                min={1}
                max={12}
                className="max-w-[140px]"
                placeholder="Total seats"
                value={form.seats}
                onChange={(e) => setForm((f) => ({ ...f, seats: e.target.value }))}
              />
              <Button type="submit" disabled={submitting} className="font-bold">
                {submitting ? "Publishing..." : "Publish Project"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {loading ? (
        <LoadingState label="Loading projects from MongoDB..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadProjects} />
      ) : projects.length === 0 ? (
        <Empty title="No projects posted yet">
          Start a capstone, research initiative, or hackathon project using the Post Project button.
        </Empty>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {projects.map((p) => {
            const membersCount = (p.members?.length || 1) + (p.joinedBy?.length || 0);
            const joined =
              (p.members || []).some((id) => String(id) === String(myId)) ||
              (p.joinedBy || []).some((id) => String(id) === String(myId));
            const full = membersCount >= (p.seats || 4);
            const ownerId = p.owner?._id || p.owner;
            const canDelete = String(ownerId) === String(myId) || me?.role === "admin";

            return (
              <Card
                key={p._id}
                className="rounded-2xl border border-border overflow-hidden flex flex-col justify-between cc-hover-card"
              >
                {p.coverImage && (
                  <div className="h-40 bg-muted overflow-hidden">
                    <SafeImage
                      src={p.coverImage}
                      alt={p.title}
                      className="w-full h-full object-cover"
                      onClick={() => setLightbox({ url: p.coverImage, title: p.title })}
                    />
                  </div>
                )}

                <div className="p-5 flex-1">
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="font-display font-bold text-base text-foreground leading-snug">{p.title}</h3>
                    <div className="flex items-center gap-1.5 flex-none">
                      <Badge variant="outline" className="font-mono text-[10.5px]">
                        {membersCount} / {p.seats} Seats
                      </Badge>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(p._id)}
                          className="p-1.5 rounded-lg text-muted-foreground hover:text-[#FD1D1D] hover:bg-[#FD1D1D]/10"
                          title="Delete project"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground mt-1 flex items-center gap-2">
                    <span>Lead: <strong className="text-foreground/85">{p.ownerName}</strong></span>
                    {p.githubUrl && (
                      <a
                        href={p.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#E1306C] hover:underline"
                      >
                        Repo <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2.5 leading-relaxed">{p.desc}</p>

                  {(p.need || []).length > 0 && (
                    <div className="flex gap-1.5 flex-wrap mt-3.5">
                      {p.need.map((n) => (
                        <Badge key={n} variant="secondary" className="text-[10px]">
                          {n}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="p-4 pt-3 border-t border-border/60 bg-muted/20">
                  <Button
                    disabled={joined || full}
                    variant={joined ? "outline" : "default"}
                    size="sm"
                    className={cn("w-full text-xs font-bold", joined && "text-emerald-600 border-emerald-500/40")}
                    onClick={() => handleJoin(p)}
                  >
                    {joined ? "Joined Team ✓" : full ? "Team Full" : "Request to Join Team"}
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
