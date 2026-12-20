import React, { useState, useEffect, useCallback } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/utils";
import {
  apiGetNotifications,
  apiMarkNotificationRead,
  apiMarkAllNotificationsRead,
} from "@/api";
import SectionHead from "../shared/SectionHead";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";

export default function NotificationsView({ toast, onUnreadChange }) {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError("");
    const res = await apiGetNotifications();
    if (res?.success) {
      const list = res.data || [];
      setNotifications(list);
      onUnreadChange?.(list.filter((n) => n.unread).length);
    } else {
      setError(res?.message || "Failed to load notifications");
    }
    setLoading(false);
  }, [onUnreadChange]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  async function markRead(id) {
    const res = await apiMarkNotificationRead(id);
    if (res?.success) {
      setNotifications((prev) => {
        const next = prev.map((n) => (n._id === id ? { ...n, unread: false } : n));
        onUnreadChange?.(next.filter((n) => n.unread).length);
        return next;
      });
    }
  }

  async function markAllRead() {
    const res = await apiMarkAllNotificationsRead();
    if (res?.success) {
      setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
      onUnreadChange?.(0);
      toast("All notifications marked as read");
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <SectionHead
        eyebrow="Broadcast Center"
        title="Notifications"
        sub="Live database alerts for messages, placement updates, events, and campus announcements."
        action={
          notifications.some((n) => n.unread) && (
            <Button variant="outline" size="sm" className="text-xs font-semibold" onClick={markAllRead}>
              Mark all as read
            </Button>
          )
        }
      />

      {loading ? (
        <LoadingState label="Loading notifications..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadNotifications} />
      ) : notifications.length === 0 ? (
        <Empty title="All caught up" icon={Bell}>
          You have no notifications yet. Activity alerts will appear here automatically.
        </Empty>
      ) : (
        <div className="space-y-2.5">
          {notifications.map((n) => (
            <Card
              key={n._id}
              onClick={() => n.unread && markRead(n._id)}
              className={cn(
                "p-4 rounded-2xl cursor-pointer transition-all duration-200 border flex items-start gap-3.5",
                n.unread
                  ? "bg-card border-l-4 border-l-[#E1306C] border-border shadow-xs"
                  : "bg-card/60 border-border/60 opacity-80"
              )}
            >
              <div
                className={cn(
                  "w-2.5 h-2.5 rounded-full mt-1.5 flex-none",
                  n.unread ? "ig-gradient-full" : "bg-muted-foreground/30"
                )}
              />
              <div className="flex-1">
                <div className="text-xs sm:text-sm text-foreground leading-relaxed">{n.text}</div>
                <div className="font-mono text-[10.5px] text-muted-foreground mt-1 capitalize">
                  {n.type} · {formatRelativeTime(n.createdAt)}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
