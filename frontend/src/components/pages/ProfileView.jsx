import React, { useState, useEffect, useCallback } from "react";
import { Check, Camera, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ROLE_META } from "@/constants";
import { formatRelativeTime } from "@/utils";
import {
  apiUpdateMe,
  apiGetPosts,
  apiGetMyRegistrations,
  apiGetMyApplications,
  apiDeleteImage,
} from "@/api";
import SectionHead from "../shared/SectionHead";
import UserAvatar from "../shared/UserAvatar";
import RoleBadge from "../shared/RoleBadge";
import Empty from "../shared/Empty";
import ImageUploadField from "../shared/ImageUploadField";
import SafeImage from "../shared/SafeImage";
import ImageLightbox from "../shared/ImageLightbox";

export default function ProfileView({ me, updateMe, toast, onNavigate }) {
  const [name, setName] = useState(me?.name || "");
  const [dept, setDept] = useState(me?.dept || "");
  const [bio, setBio] = useState(me?.bio || "");
  const [skillsText, setSkillsText] = useState((me?.skills || []).join(", "));
  const [editing, setEditing] = useState(false);
  const [showPhotoTools, setShowPhotoTools] = useState(false);
  const [saving, setSaving] = useState(false);

  const [savedPosts, setSavedPosts] = useState([]);
  const [regCount, setRegCount] = useState(0);
  const [appCount, setAppCount] = useState(0);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    setName(me?.name || "");
    setDept(me?.dept || "");
    setBio(me?.bio || "");
    setSkillsText((me?.skills || []).join(", "));
  }, [me]);

  const loadExtras = useCallback(async () => {
    const [pRes, rRes, aRes] = await Promise.all([
      apiGetPosts({ saved: "true", limit: 20 }),
      apiGetMyRegistrations(),
      apiGetMyApplications(),
    ]);
    if (pRes?.success) setSavedPosts(pRes.data || []);
    if (rRes?.success) setRegCount(rRes.count || rRes.data?.length || 0);
    if (aRes?.success) setAppCount(aRes.count || aRes.data?.length || 0);
  }, []);

  useEffect(() => {
    loadExtras();
  }, [loadExtras]);

  async function saveProfile() {
    setSaving(true);
    const res = await apiUpdateMe({
      name: name.trim() || me.name,
      dept: dept.trim(),
      bio,
      skills: skillsText.split(",").map((s) => s.trim()).filter(Boolean),
    });
    setSaving(false);

    if (res?.success && res.user) {
      updateMe(res.user);
      setEditing(false);
      toast("Profile updated in MongoDB");
    } else {
      toast(res?.message || "Could not update profile");
    }
  }

  async function handleAvatarChange(img) {
    const res = await apiUpdateMe({
      profilePicture: img?.url || null,
      profilePicturePublicId: img?.publicId || null,
    });
    if (res?.success && res.user) {
      updateMe(res.user);
      toast(img ? "Profile picture updated" : "Profile picture removed");
    } else {
      toast(res?.message || "Failed to update profile picture");
    }
  }

  async function handleCoverChange(img) {
    const res = await apiUpdateMe({
      coverImage: img?.url || null,
      coverImagePublicId: img?.publicId || null,
    });
    if (res?.success && res.user) {
      updateMe(res.user);
      toast(img ? "Cover banner updated" : "Cover banner removed");
    } else {
      toast(res?.message || "Failed to update cover banner");
    }
  }

  async function removeAvatarDirectly() {
    if (me?.profilePicturePublicId) {
      await apiDeleteImage(me.profilePicturePublicId);
    }
    await handleAvatarChange(null);
  }

  return (
    <div className="space-y-6">
      <ImageLightbox src={lightbox?.url} title={lightbox?.title} onClose={() => setLightbox(null)} />

      <SectionHead
        eyebrow="Campus Identity"
        title="My Profile & Media"
        sub="Manage your profile photo, cover banner, bio, skills, and saved institutional posts."
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px] gap-6 items-start">
        <div className="space-y-6">
          <Card className="rounded-2xl border border-border shadow-ig-card overflow-hidden">
            {/* Cover Banner */}
            <div className="h-36 relative overflow-hidden ig-gradient">
              {me?.coverImage && (
                <SafeImage
                  src={me.coverImage}
                  alt="Profile cover"
                  className="w-full h-full object-cover"
                  onClick={() => setLightbox({ url: me.coverImage, title: `${me.name} · Cover` })}
                />
              )}
              <div className="absolute top-3 right-3 font-mono text-[10px] font-bold text-white bg-black/40 backdrop-blur px-2.5 py-1 rounded-full">
                {ROLE_META[me?.role]?.label || me?.role}
              </div>
            </div>

            <CardContent className="p-6 pt-0 relative">
              <div className="flex justify-between items-end -mt-12 mb-4 flex-wrap gap-4">
                <div className="relative">
                  <UserAvatar name={me?.name} src={me?.profilePicture} size={84} ring />
                  {me?.profilePicture && (
                    <button
                      type="button"
                      onClick={removeAvatarDirectly}
                      className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#FD1D1D] text-white flex items-center justify-center shadow-sm hover:brightness-110"
                      title="Remove profile photo"
                    >
                      <Trash2 size={12} />
                    </button>
                  )}
                </div>

                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-xs font-semibold gap-1.5"
                    onClick={() => setShowPhotoTools((s) => !s)}
                  >
                    <Camera size={13} className="text-[#E1306C]" />
                    <span>{showPhotoTools ? "Hide Photo Uploads" : "Edit Photos"}</span>
                  </Button>

                  {!editing ? (
                    <Button size="sm" className="text-xs font-bold" onClick={() => setEditing(true)}>
                      Edit Details
                    </Button>
                  ) : (
                    <>
                      <Button size="sm" disabled={saving} className="text-xs font-bold" onClick={saveProfile}>
                        {saving ? "Saving..." : "Save"}
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs" onClick={() => setEditing(false)}>
                        Cancel
                      </Button>
                    </>
                  )}
                </div>
              </div>

              {showPhotoTools && (
                <div className="mb-5 p-4 rounded-2xl border border-border bg-muted/30 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ImageUploadField
                    folder="profiles"
                    label="Profile Picture / Logo"
                    value={
                      me?.profilePicture
                        ? { url: me.profilePicture, publicId: me.profilePicturePublicId }
                        : null
                    }
                    onChange={handleAvatarChange}
                    onError={(m) => toast(m)}
                    compact
                  />
                  <ImageUploadField
                    folder="banners"
                    label="Cover Banner"
                    value={
                      me?.coverImage
                        ? { url: me.coverImage, publicId: me.coverImagePublicId }
                        : null
                    }
                    onChange={handleCoverChange}
                    onError={(m) => toast(m)}
                    compact
                  />
                </div>
              )}

              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display font-extrabold text-xl text-foreground">{me?.name}</h2>
                  <RoleBadge role={me?.role} />
                </div>
                <div className="font-mono text-xs text-muted-foreground mt-1">
                  {me?.roll ? `ID #${me.roll} · ` : ""}{me?.dept} · {me?.email}
                </div>
              </div>

              {!editing ? (
                <div className="mt-4">
                  <p className="text-sm text-foreground/90 leading-relaxed bg-muted/35 p-3.5 rounded-xl border border-border/60">
                    {me?.bio || "No biography added yet. Click Edit Details to add your academic summary."}
                  </p>
                  <div className="mt-4">
                    <div className="font-mono text-[10.5px] uppercase font-bold text-muted-foreground mb-2">
                      Skills & Specialties
                    </div>
                    {(me?.skills || []).length === 0 ? (
                      <div className="text-xs text-muted-foreground">No skills listed yet.</div>
                    ) : (
                      <div className="flex gap-1.5 flex-wrap">
                        {me.skills.map((s) => (
                          <Badge key={s} variant="success" className="text-xs py-1 px-2.5 gap-1">
                            <Check size={11} /> {s}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                        Display Name
                      </label>
                      <Input value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                        Department
                      </label>
                      <Input value={dept} onChange={(e) => setDept(e.target.value)} />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                      Bio Statement
                    </label>
                    <textarea className="cc-textarea" value={bio} onChange={(e) => setBio(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider block mb-1">
                      Skills (Comma separated)
                    </label>
                    <Input value={skillsText} onChange={(e) => setSkillsText(e.target.value)} />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div>
            <h3 className="font-display font-bold text-base text-foreground mb-3">Saved Posts</h3>
            {savedPosts.length === 0 ? (
              <Empty title="No saved posts">
                Bookmark announcements, project updates, or placement circulars from the Campus Feed to save them here.
              </Empty>
            ) : (
              <div className="space-y-3">
                {savedPosts.map((p) => (
                  <Card key={p._id} className="p-4 rounded-xl border border-border">
                    <div className="flex justify-between text-xs text-muted-foreground mb-1">
                      <span className="font-bold text-foreground">{p.authorName}</span>
                      <span>{formatRelativeTime(p.createdAt)}</span>
                    </div>
                    <p className="text-xs text-foreground/90">{p.text}</p>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 sticky top-[76px] hidden lg:block">
          <Card className="rounded-2xl border border-border p-5 shadow-xs space-y-3">
            <div className="font-mono text-[11px] font-bold uppercase text-muted-foreground">
              Institutional Summary
            </div>
            {[
              ["College UID", me?.roll ? `#${me.roll}` : "—"],
              ["Department", me?.dept || "—"],
              ["Role", ROLE_META[me?.role]?.label || me?.role],
              ["Account Status", me?.status || "active"],
              ["Registered Events", regCount],
              ["Drive Submissions", appCount],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between items-center text-xs py-1.5 border-b border-border/60 last:border-0">
                <span className="text-muted-foreground">{k}</span>
                <span className="font-mono font-bold text-foreground capitalize">{v}</span>
              </div>
            ))}
          </Card>

          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs font-semibold"
            onClick={() => onNavigate("settings")}
          >
            Manage Theme & Privacy
          </Button>
        </div>
      </div>
    </div>
  );
}
