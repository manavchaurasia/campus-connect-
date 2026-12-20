import React, { useState, useEffect, useCallback } from "react";
import {
  Home,
  Compass,
  Calendar,
  Briefcase,
  UserCheck,
  Bell,
  Sun,
  Moon,
  LogOut,
  Menu,
  ChevronLeft,
  Image as ImageIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getNavSections, ROLE_META } from "@/constants";
import { resolveInstitution } from "@/institutionConfig";
import { apiGetNotifications } from "@/api";
import CampusLogo from "../shared/CampusLogo";
import UserAvatar from "../shared/UserAvatar";
import RoleBadge from "../shared/RoleBadge";
import ToastWrap from "../shared/ToastWrap";

import HomeFeed from "../pages/HomeFeed";
import ExplorePeople from "../pages/ExplorePeople";
import EventsView from "../pages/EventsView";
import PlacementView from "../pages/PlacementView";
import SkillDiscovery from "../pages/SkillDiscovery";
import ProjectsView from "../pages/ProjectsView";
import GalleryView from "../pages/GalleryView";
import MarketView from "../pages/MarketView";
import LostFoundView from "../pages/LostFoundView";
import MessagesView from "../pages/MessagesView";
import NotificationsView from "../pages/NotificationsView";
import ProfileView from "../pages/ProfileView";
import SettingsView from "../pages/SettingsView";
import RoleDashboard from "../dashboards/RoleDashboard";

export default function MainApp({
  me,
  updateMe,
  logout,
  toast,
  toasts,
  theme,
  toggleTheme,
}) {
  const role = me?.role || "student";
  const [view, setView] = useState(role === "student" ? "home" : "dashboard");
  const [navOpen, setNavOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeThreadId, setActiveThreadId] = useState(null);

  const currentInst = resolveInstitution(me);
  const navSections = getNavSections(role);

  const refreshUnread = useCallback(async () => {
    const res = await apiGetNotifications();
    if (res?.success) {
      setUnreadCount((res.data || []).filter((n) => n.unread).length);
    }
  }, []);

  useEffect(() => {
    refreshUnread();
  }, [refreshUnread]);

  function go(nextView) {
    setView(nextView);
    setNavOpen(false);
  }

  return (
    <div className="min-h-screen w-full bg-background flex flex-col font-sans">
      <ToastWrap toasts={toasts} />

      {/* Top Header */}
      <header className="sticky top-0 z-50 h-15 bg-card/85 backdrop-blur-md border-b border-border px-4 sm:px-6 flex items-center justify-between shadow-xs py-2.5">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="cc-mobile-only h-9 w-9"
            onClick={() => setNavOpen((o) => !o)}
          >
            {navOpen ? <ChevronLeft size={18} /> : <Menu size={18} />}
          </Button>

          <div
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => go(role === "student" ? "home" : "dashboard")}
          >
            <CampusLogo size={30} />
            <div className="hidden sm:flex items-center gap-2.5">
              <span className="h-4 w-px bg-border" />
              <span
                className="text-xs font-medium text-muted-foreground max-w-[240px] truncate"
                title={currentInst.name}
              >
                {currentInst.name}
              </span>
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full ig-gradient-soft border border-[#E1306C]/15 text-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="font-semibold text-foreground">Live Database</span>
          <span className="text-border">·</span>
          <span className="text-muted-foreground">
            {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <RoleBadge role={role} />

          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="h-9 w-9 text-muted-foreground hover:text-foreground"
            title={theme === "dark" ? "Switch to Light mode" : "Switch to Dark mode"}
          >
            {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => go("notifications")}
            className="h-9 w-9 text-muted-foreground hover:text-foreground relative"
            title="Notifications"
          >
            <Bell size={16} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 rounded-full ig-gradient text-white font-bold text-[9px] flex items-center justify-center px-1">
                {unreadCount}
              </span>
            )}
          </Button>

          <div
            onClick={() => go("profile")}
            className="flex items-center gap-2 cursor-pointer select-none group p-1 rounded-full hover:bg-muted/60 transition-colors"
            title="My Profile"
          >
            <UserAvatar name={me?.name} src={me?.profilePicture} size={32} ring />
            <div className="hidden lg:block text-left pr-1">
              <div className="text-xs font-bold text-foreground leading-tight group-hover:text-[#E1306C] transition-colors">
                {me?.name?.split(" ")[0] || "Profile"}
              </div>
              <div className="text-[10px] text-muted-foreground capitalize">
                {ROLE_META[role]?.label || role}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar */}
        <aside
          className={cn(
            "w-64 flex-none border-r border-border bg-card/80 backdrop-blur p-3.5 space-y-5 select-none overflow-y-auto",
            navOpen ? "cc-sidebar-open" : "cc-sidebar-closed"
          )}
          style={{ height: "calc(100vh - 60px)", position: "sticky", top: "60px" }}
        >
          <div
            onClick={() => go("profile")}
            className="p-3 rounded-2xl border border-border bg-muted/35 flex items-center gap-2.5 cursor-pointer hover:border-[#E1306C]/35 transition-colors"
          >
            <UserAvatar name={me?.name} src={me?.profilePicture} size={34} ring />
            <div className="min-w-0 flex-1">
              <div className="font-bold text-xs text-foreground truncate">{me?.name}</div>
              <div className="text-[11px] text-muted-foreground truncate">
                {me?.dept || currentInst.shortName}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {navSections.map((sec) => (
              <div key={sec.label} className="space-y-1">
                <div className="px-3 mb-1 text-[10.5px] font-bold text-muted-foreground tracking-wider uppercase">
                  {sec.label}
                </div>
                {sec.items.map((item) => {
                  const Icon = item.icon;
                  const isSelected = view === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => go(item.key)}
                      className={cn(
                        "w-full flex items-center gap-2.5 px-3 h-9 rounded-xl text-xs font-semibold transition-all cursor-pointer select-none text-left",
                        isSelected
                          ? "ig-gradient text-white shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/70"
                      )}
                    >
                      <Icon size={16} className={isSelected ? "text-white" : "text-muted-foreground"} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {item.key === "notifications" && unreadCount > 0 && (
                        <span
                          className={cn(
                            "min-w-[18px] h-4 rounded-full font-bold text-[10px] flex items-center justify-center px-1",
                            isSelected ? "bg-white text-[#E1306C]" : "ig-gradient text-white"
                          )}
                        >
                          {unreadCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-border">
            <Button
              variant="ghost"
              className="w-full justify-start gap-2 text-xs h-9 text-muted-foreground hover:text-[#FD1D1D] hover:bg-[#FD1D1D]/10"
              onClick={logout}
            >
              <LogOut size={14} />
              <span>Sign out</span>
            </Button>
          </div>
        </aside>

        {/* Active View */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24">
          {view === "dashboard" && (
            <RoleDashboard
              me={me}
              updateMe={updateMe}
              toast={toast}
              setView={go}
              onOpenThread={(tid) => setActiveThreadId(tid)}
            />
          )}
          {view === "home" && <HomeFeed me={me} toast={toast} onNavigate={go} />}
          {view === "explore" && (
            <ExplorePeople
              me={me}
              onNavigate={go}
              onOpenThread={(tid) => setActiveThreadId(tid)}
              toast={toast}
            />
          )}
          {view === "events" && <EventsView me={me} toast={toast} />}
          {view === "gallery" && <GalleryView me={me} toast={toast} />}
          {view === "placement" && <PlacementView me={me} toast={toast} />}
          {view === "skill" && (
            <SkillDiscovery
              me={me}
              onNavigate={go}
              onOpenThread={(tid) => setActiveThreadId(tid)}
              toast={toast}
            />
          )}
          {view === "projects" && <ProjectsView me={me} toast={toast} />}
          {view === "market" && (
            <MarketView
              me={me}
              toast={toast}
              onNavigate={go}
              onOpenThread={(tid) => setActiveThreadId(tid)}
            />
          )}
          {view === "lostfound" && <LostFoundView me={me} toast={toast} />}
          {view === "messages" && (
            <MessagesView me={me} initialThreadId={activeThreadId} toast={toast} />
          )}
          {view === "notifications" && (
            <NotificationsView toast={toast} onUnreadChange={setUnreadCount} />
          )}
          {view === "profile" && (
            <ProfileView me={me} updateMe={updateMe} toast={toast} onNavigate={go} />
          )}
          {view === "settings" && (
            <SettingsView
              me={me}
              updateMe={updateMe}
              logout={logout}
              toast={toast}
              theme={theme}
              toggleTheme={toggleTheme}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="cc-bottomnav cc-mobile-only">
        {[
          [role === "student" ? "home" : "dashboard", Home, role === "student" ? "Feed" : "Console"],
          ["explore", Compass, "Directory"],
          ["gallery", ImageIcon, "Gallery"],
          ["events", Calendar, "Events"],
          ["placement", Briefcase, "Drives"],
          ["profile", UserCheck, "Profile"],
        ].map(([key, Icon, label]) => (
          <button
            key={key}
            type="button"
            className={cn("cc-bottomtab", view === key && "active")}
            onClick={() => go(key)}
          >
            <Icon size={17} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
