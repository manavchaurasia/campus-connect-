import React, { useState, useEffect, useCallback } from "react";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { apiGetClubs, apiGetDashboardStats, apiUpdateMe } from "@/api";
import SectionHead from "../shared/SectionHead";
import UserAvatar from "../shared/UserAvatar";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";
import ImageUploadField from "../shared/ImageUploadField";

export default function ClubDashboard({ me, updateMe, toast, setView }) {
  const [clubs, setClubs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    const [cRes, sRes] = await Promise.all([apiGetClubs(), apiGetDashboardStats()]);
    if (sRes?.success) setStats(sRes.data);
    if (cRes?.success) {
      setClubs(cRes.data || []);
    } else {
      setError(cRes?.message || "Failed to load clubs directory");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleClubLogoChange(img) {
    const res = await apiUpdateMe({
      profilePicture: img?.url || null,
      profilePicturePublicId: img?.publicId || null,
    });
    if (res?.success && res.user) {
      updateMe(res.user);
      toast(img ? "Club logo updated" : "Club logo removed");
      loadData();
    } else {
      toast(res?.message || "Failed to update club logo");
    }
  }

  return (
    <div className="space-y-6">
      <SectionHead
        eyebrow="Societies Council"
        title="Club & Society Console"
        sub="Manage your club branding logo, inspect registered campus societies, and host campus events."
        action={
          <Button size="sm" onClick={() => setView("events")}>
            Manage Events
          </Button>
        }
      />

      <div className="cc-briefing-strip">
        <div className="cc-briefing-primary">
          <div>
            <span className="font-mono text-[10px] uppercase font-bold text-[#E1306C] tracking-wider block mb-1">
              CAMPUS SOCIETIES
            </span>
            <div className="font-display text-3xl font-black text-foreground">
              {stats?.users?.roles?.club ?? clubs.length} Clubs
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Active club coordinator accounts in MongoDB
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-border/60 text-xs font-mono text-muted-foreground">
            Event Registrations: {stats?.eventRegistrations ?? 0}
          </div>
        </div>

        <div className="cc-briefing-secondary">
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Total Events</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">{stats?.events ?? 0}</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Gallery Photos</div>
            <div className="font-display text-2xl font-black ig-gradient-text mt-0.5">{stats?.gallery ?? 0}</div>
          </div>
          <div>
            <div className="font-mono text-[10.5px] uppercase text-muted-foreground">Campus Feed</div>
            <div className="font-display text-2xl font-black text-foreground mt-0.5">{stats?.posts ?? 0} Posts</div>
          </div>
        </div>
      </div>

      {/* Club Profile Logo Upload */}
      <Card className="p-5 rounded-2xl border border-border shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <UserAvatar name={me?.name} src={me?.profilePicture} size={48} ring />
          <div>
            <div className="font-display font-bold text-base text-foreground">{me?.name} — Club Logo</div>
            <div className="text-xs text-muted-foreground">Upload or update your official society emblem</div>
          </div>
        </div>
        <ImageUploadField
          folder="clubs"
          label="Club Logo / Emblem"
          value={
            me?.profilePicture
              ? { url: me.profilePicture, publicId: me.profilePicturePublicId }
              : null
          }
          onChange={handleClubLogoChange}
          onError={(m) => toast(m)}
          compact
        />
      </Card>

      <Card className="rounded-2xl border border-border shadow-xs overflow-hidden">
        <div className="p-4 border-b border-border/60 font-display font-bold text-sm text-foreground">
          Registered Clubs & Societies ({clubs.length})
        </div>
        {loading ? (
          <LoadingState label="Loading campus clubs..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : clubs.length === 0 ? (
          <Empty title="No clubs registered" icon={Users}>
            No club accounts exist in MongoDB yet.
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/40 font-mono text-[10.5px] uppercase text-muted-foreground border-b border-border">
                <tr>
                  <th className="p-3.5">Club / Society</th>
                  <th className="p-3.5">Department / Wing</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">Events Hosted</th>
                  <th className="p-3.5">Posts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {clubs.map((c) => (
                  <tr key={c._id} className="hover:bg-muted/30 transition-colors">
                    <td className="p-3.5 font-bold text-foreground flex items-center gap-2.5">
                      <UserAvatar name={c.name} src={c.profilePicture} size={28} />
                      <span>{c.name}</span>
                    </td>
                    <td className="p-3.5"><Badge variant="outline">{c.dept || "Campus"}</Badge></td>
                    <td className="p-3.5 font-mono text-muted-foreground">{c.email}</td>
                    <td className="p-3.5 font-mono font-semibold">{c.eventsCount ?? 0}</td>
                    <td className="p-3.5 font-mono font-semibold">{c.postsCount ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
