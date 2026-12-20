import React, { useState, useEffect, useCallback } from "react";
import { Send, Plus, Search, MessageSquare, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/utils";
import {
  apiGetThreads,
  apiStartThread,
  apiGetThreadMessages,
  apiSendMessage,
  apiGetUsers,
} from "@/api";
import SectionHead from "../shared/SectionHead";
import UserAvatar from "../shared/UserAvatar";
import Empty from "../shared/Empty";
import { LoadingState, ErrorState } from "../shared/LoadingState";
import ImageUploadField from "../shared/ImageUploadField";
import SafeImage from "../shared/SafeImage";
import ImageLightbox from "../shared/ImageLightbox";

export default function MessagesView({ me, initialThreadId, toast }) {
  const [threads, setThreads] = useState([]);
  const [activeId, setActiveId] = useState(initialThreadId || null);
  const [messages, setMessages] = useState([]);
  const [loadingThreads, setLoadingThreads] = useState(true);
  const [loadingMsgs, setLoadingMsgs] = useState(false);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState("");
  const [chatImage, setChatImage] = useState(null);
  const [showPhotoUpload, setShowPhotoUpload] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  // New chat modal/picker
  const [showNewChat, setShowNewChat] = useState(false);
  const [userQuery, setUserQuery] = useState("");
  const [userResults, setUserResults] = useState([]);

  const myId = me?._id || me?.id;

  const loadThreads = useCallback(async () => {
    setLoadingThreads(true);
    setError("");
    const res = await apiGetThreads();
    if (res?.success) {
      const list = res.data || [];
      setThreads(list);
      setActiveId((prev) => prev || initialThreadId || list[0]?._id || null);
    } else {
      setError(res?.message || "Failed to load conversations");
    }
    setLoadingThreads(false);
  }, [initialThreadId]);

  useEffect(() => {
    loadThreads();
  }, [loadThreads]);

  useEffect(() => {
    if (initialThreadId) setActiveId(initialThreadId);
  }, [initialThreadId]);

  const loadMessages = useCallback(async (threadId) => {
    if (!threadId) {
      setMessages([]);
      return;
    }
    setLoadingMsgs(true);
    const res = await apiGetThreadMessages(threadId);
    if (res?.success) {
      setMessages(res.data || []);
    }
    setLoadingMsgs(false);
  }, []);

  useEffect(() => {
    loadMessages(activeId);
  }, [activeId, loadMessages]);

  useEffect(() => {
    if (!showNewChat) return;
    const timer = setTimeout(async () => {
      const res = await apiGetUsers({ q: userQuery.trim() || undefined, limit: 10 });
      if (res?.success) {
        setUserResults((res.data || []).filter((u) => String(u._id) !== String(myId)));
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [showNewChat, userQuery, myId]);

  async function handleStartChat(userId) {
    const res = await apiStartThread(userId);
    if (res?.success && res.data) {
      setShowNewChat(false);
      setUserQuery("");
      await loadThreads();
      setActiveId(res.data._id);
    } else {
      toast(res?.message || "Could not start conversation");
    }
  }

  async function handleSend() {
    if (!activeId || (!draft.trim() && !chatImage?.url)) return;
    const res = await apiSendMessage(activeId, {
      text: draft.trim(),
      imageUrl: chatImage?.url || null,
      imagePublicId: chatImage?.publicId || null,
    });
    if (res?.success && res.data) {
      setMessages((prev) => [...prev, res.data]);
      setThreads((prev) =>
        prev.map((t) =>
          t._id === activeId ? { ...t, lastMessage: res.data.text, lastMessageAt: new Date().toISOString() } : t
        )
      );
      setDraft("");
      setChatImage(null);
      setShowPhotoUpload(false);
    } else {
      toast(res?.message || "Message failed to send");
    }
  }

  function getOtherParticipant(thread) {
    if (!thread) return null;
    return (thread.participants || []).find((p) => String(p._id) !== String(myId)) || thread.participants?.[0];
  }

  const activeThread = threads.find((t) => t._id === activeId) || null;
  const activeOther = getOtherParticipant(activeThread);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <ImageLightbox src={lightbox?.url} title={lightbox?.title} onClose={() => setLightbox(null)} />

      <SectionHead
        eyebrow="Direct Communications"
        title="Messages"
        sub="Real-time database-backed conversations with students, faculty, clubs, and placement officers."
        action={
          <Button size="sm" className="gap-1.5" onClick={() => setShowNewChat((s) => !s)}>
            <Plus size={14} />
            <span>New Message</span>
          </Button>
        }
      />

      {showNewChat && (
        <Card className="cc-rise p-4 rounded-2xl border-2 border-[#E1306C]/35 bg-card space-y-3">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={userQuery}
              onChange={(e) => setUserQuery(e.target.value)}
              placeholder="Search user by name, email, or roll number to message…"
              className="pl-9 h-9 text-xs"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-52 overflow-y-auto">
            {userResults.map((u) => (
              <button
                key={u._id}
                type="button"
                onClick={() => handleStartChat(u._id)}
                className="flex items-center gap-2.5 p-2 rounded-xl border border-border hover:border-[#E1306C]/40 hover:bg-muted/50 text-left transition-colors"
              >
                <UserAvatar name={u.name} src={u.profilePicture} size={32} />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-foreground truncate">{u.name}</div>
                  <div className="text-[11px] text-muted-foreground truncate capitalize">
                    {u.role} · {u.dept}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </Card>
      )}

      {loadingThreads ? (
        <LoadingState label="Loading conversations..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadThreads} />
      ) : threads.length === 0 ? (
        <Empty title="No conversations yet" icon={MessageSquare}>
          Click &ldquo;New Message&rdquo; above or click Message on any profile in Directory to start chatting.
        </Empty>
      ) : (
        <Card className="rounded-2xl border border-border shadow-ig-card overflow-hidden flex flex-col md:flex-row min-h-[500px]">
          <div className="w-full md:w-72 border-b md:border-b-0 md:border-r border-border bg-card/60 flex-none p-2.5 space-y-1">
            <div className="font-mono text-[10px] uppercase font-bold text-muted-foreground px-3 py-2">
              Conversations ({threads.length})
            </div>
            {threads.map((t) => {
              const other = getOtherParticipant(t);
              const selected = t._id === activeId;
              return (
                <div
                  key={t._id}
                  onClick={() => setActiveId(t._id)}
                  className={cn(
                    "p-3 rounded-xl cursor-pointer transition-all flex items-center gap-3",
                    selected
                      ? "ig-gradient-soft border border-[#E1306C]/25 text-foreground font-semibold"
                      : "hover:bg-muted/50 text-muted-foreground"
                  )}
                >
                  <UserAvatar name={other?.name} src={other?.profilePicture} size={38} ring={selected} />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-foreground truncate">{other?.name || "Member"}</div>
                    <div className="text-[11px] text-muted-foreground truncate">
                      {t.lastMessage || "Start conversation"}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex-1 flex flex-col bg-card">
            {activeThread ? (
              <>
                <div className="p-4 border-b border-border flex items-center gap-3">
                  <UserAvatar name={activeOther?.name} src={activeOther?.profilePicture} size={38} ring />
                  <div>
                    <div className="font-display font-bold text-sm text-foreground">{activeOther?.name}</div>
                    <div className="text-[11px] font-mono text-muted-foreground capitalize">
                      {activeOther?.role} {activeOther?.dept ? `· ${activeOther.dept}` : ""}
                    </div>
                  </div>
                </div>

                <div className="flex-1 p-4 overflow-y-auto max-h-[360px] space-y-3">
                  {loadingMsgs ? (
                    <LoadingState label="Loading messages..." />
                  ) : messages.length === 0 ? (
                    <div className="text-center text-xs text-muted-foreground py-10">
                      Say hello to {activeOther?.name}!
                    </div>
                  ) : (
                    messages.map((m) => {
                      const isMe = String(m.sender) === String(myId);
                      return (
                        <div key={m._id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
                          <div
                            className={cn(
                              "px-4 py-2.5 rounded-2xl text-xs max-w-[78%] leading-relaxed shadow-xs space-y-2",
                              isMe
                                ? "ig-gradient text-white rounded-br-xs"
                                : "bg-muted text-foreground rounded-bl-xs"
                            )}
                          >
                            {m.imageUrl && (
                              <SafeImage
                                src={m.imageUrl}
                                alt="Chat attachment"
                                className="max-h-48 rounded-xl object-cover"
                                onClick={() => setLightbox({ url: m.imageUrl, title: m.senderName })}
                              />
                            )}
                            <div>{m.text}</div>
                            <div className={cn("text-[9.5px] opacity-75", isMe ? "text-right" : "text-left")}>
                              {formatRelativeTime(m.createdAt)}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="p-3 border-t border-border space-y-2">
                  {showPhotoUpload && (
                    <ImageUploadField
                      folder="general"
                      label="Attach Image"
                      value={chatImage}
                      onChange={setChatImage}
                      onError={(m) => toast(m)}
                      compact
                    />
                  )}
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => setShowPhotoUpload((s) => !s)}
                      title="Attach image"
                    >
                      <ImageIcon size={15} className="text-[#E1306C]" />
                    </Button>
                    <Input
                      className="text-xs flex-1"
                      placeholder={`Message ${activeOther?.name || ""}…`}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    />
                    <Button size="icon" className="flex-none" onClick={handleSend}>
                      <Send size={14} />
                    </Button>
                  </div>
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs text-muted-foreground">
                Select a conversation on the left
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
