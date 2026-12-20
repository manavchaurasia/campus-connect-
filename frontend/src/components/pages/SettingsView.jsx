import React, { useState } from "react";
import { Sun, Moon, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ROLE_META } from "@/constants";
import { apiUpdateMe } from "@/api";
import SectionHead from "../shared/SectionHead";
import RoleBadge from "../shared/RoleBadge";

const DEFAULT_SETTINGS = {
  notifEvents: true,
  notifPlacement: true,
  notifFaculty: true,
  notifDM: true,
  notifMarket: true,
  privPortfolio: true,
  privEmail: false,
  privClubDM: true,
};

export default function SettingsView({ me, updateMe, logout, toast, theme, toggleTheme }) {
  const [settings, setSettings] = useState({ ...DEFAULT_SETTINGS, ...(me?.settings || {}) });

  async function toggleSetting(key) {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    const res = await apiUpdateMe({ settings: next });
    if (res?.success && res.user) {
      updateMe(res.user);
      toast("Preference saved to MongoDB");
    } else {
      toast(res?.message || "Could not save preference");
    }
  }

  const notifs = [
    ["notifEvents", "Event Reminders & RSVP Confirmations"],
    ["notifPlacement", "Placement Drive Alerts & Shortlists"],
    ["notifFaculty", "Departmental Notices & Assignments"],
    ["notifDM", "Direct Peer Messages"],
    ["notifMarket", "Marketplace Inquiries"],
  ];

  const privacy = [
    ["privPortfolio", "Show Skill Discovery profile to placement & faculty"],
    ["privEmail", "Display institutional email in directory details"],
    ["privClubDM", "Allow club coordinators to message me about events"],
  ];

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <SectionHead
        eyebrow="System Configuration"
        title="Settings & Preferences"
        sub="Customize your theme, notification dispatches, and privacy settings stored in MongoDB."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="p-5 rounded-2xl border border-border shadow-xs">
          <div className="font-display font-bold text-base text-foreground mb-1">Appearance & Theme</div>
          <p className="text-xs text-muted-foreground mb-4">
            Switch between crisp light mode and obsidian dark mode with Instagram-inspired highlights.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant={theme === "light" ? "default" : "outline"}
              className="text-xs font-bold gap-2"
              onClick={() => theme !== "light" && toggleTheme()}
            >
              <Sun size={14} /> Light Mode
            </Button>
            <Button
              variant={theme === "dark" ? "default" : "outline"}
              className="text-xs font-bold gap-2"
              onClick={() => theme !== "dark" && toggleTheme()}
            >
              <Moon size={14} /> Dark Mode
            </Button>
          </div>
        </Card>

        <Card className="p-5 rounded-2xl border border-border shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <div className="font-display font-bold text-base text-foreground">Role & Access Control</div>
            <RoleBadge role={me?.role} />
          </div>
          <p className="text-xs text-muted-foreground leading-relaxed">
            <ShieldCheck size={13} className="inline mr-1 text-[#E1306C]" />
            {ROLE_META[me?.role]?.desc || "Authenticated campus account."}
          </p>
          <div className="pt-2 border-t border-border flex justify-between items-center">
            <span className="text-xs text-muted-foreground font-mono">{me?.email}</span>
            <Button variant="logout" size="sm" onClick={logout} className="gap-1.5 text-xs">
              <LogOut size={13} /> Sign out
            </Button>
          </div>
        </Card>

        <Card className="p-5 rounded-2xl border border-border shadow-xs">
          <div className="font-display font-bold text-base text-foreground mb-1">Notification Dispatches</div>
          <p className="text-xs text-muted-foreground mb-3">Choose which alerts appear in your feed.</p>
          <div className="space-y-2">
            {notifs.map(([k, label]) => (
              <label key={k} className="flex justify-between items-center py-2 border-b border-border/60 last:border-0 text-xs text-foreground cursor-pointer">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={!!settings[k]}
                  onChange={() => toggleSetting(k)}
                  className="w-4 h-4 rounded accent-[#E1306C] cursor-pointer"
                />
              </label>
            ))}
          </div>
        </Card>

        <Card className="p-5 rounded-2xl border border-border shadow-xs">
          <div className="font-display font-bold text-base text-foreground mb-1">Directory Privacy</div>
          <p className="text-xs text-muted-foreground mb-3">Control how your profile is shared across campus.</p>
          <div className="space-y-2">
            {privacy.map(([k, label]) => (
              <label key={k} className="flex justify-between items-center py-2 border-b border-border/60 last:border-0 text-xs text-foreground cursor-pointer">
                <span>{label}</span>
                <input
                  type="checkbox"
                  checked={!!settings[k]}
                  onChange={() => toggleSetting(k)}
                  className="w-4 h-4 rounded accent-[#E1306C] cursor-pointer"
                />
              </label>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
