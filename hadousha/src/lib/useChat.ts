"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { createClient, type RealtimeChannel } from "@supabase/supabase-js";
import { other, type Message, type Who } from "./types";

export type Status = "loading" | "online" | "reconnecting" | "offline";

export function useChat() {
  const [who, setWho] = useState<Who | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [partnerOnline, setPartnerOnline] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [lastSeen, setLastSeen] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);

  const channel = useRef<RealtimeChannel | null>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingSent = useRef(0);
  const whoRef = useRef<Who | null>(null);

  const api = useCallback(async <T,>(url: string, init?: RequestInit): Promise<T> => {
    const r = await fetch(url, init);
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { window.location.href = "/"; throw new Error("session"); }
    if (!r.ok) throw new Error(j.error ?? "صار خطأ… جرّب تاني ❤️");
    return j as T;
  }, []);

  const markRead = useCallback(() => {
    if (document.visibilityState !== "visible") return;
    fetch("/api/read", { method: "POST" }).catch(() => {});
  }, []);

  const loadLatest = useCallback(async () => {
    const j = await api<{ messages: Message[] }>("/api/messages");
    setMessages(j.messages);
    setHasMore(j.messages.length >= 60);
    markRead();
  }, [api, markRead]);

  const loadOlder = useCallback(async () => {
    const first = messages[0];
    if (!first || !hasMore) return;
    const j = await api<{ messages: Message[] }>(`/api/messages?before=${encodeURIComponent(first.created_at)}`);
    setMessages((m) => [...j.messages, ...m]);
    setHasMore(j.messages.length >= 60);
  }, [api, messages, hasMore]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const s = await api<{ who: Who; room: string }>("/api/session");
        if (cancelled) return;
        setWho(s.who); whoRef.current = s.who;
        await loadLatest();

        const supa = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
          realtime: { params: { eventsPerSecond: 10 } },
        });
        const ch = supa.channel(s.room, { config: { broadcast: { self: false }, presence: { key: s.who } } });
        channel.current = ch;

        const syncPresence = () => {
          const state = ch.presenceState<{ at: string }>();
          const p = state[other(s.who)];
          setPartnerOnline(!!p && p.length > 0);
        };

        ch.on("broadcast", { event: "message" }, ({ payload }) => {
          const m = payload as Message;
          setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
          if (m.sender !== s.who) { setPartnerTyping(false); markRead(); }
        })
          .on("broadcast", { event: "typing" }, ({ payload }) => {
            if ((payload as { who: Who }).who === s.who) return;
            setPartnerTyping(true);
            if (typingTimer.current) clearTimeout(typingTimer.current);
            typingTimer.current = setTimeout(() => setPartnerTyping(false), 3000);
          })
          .on("broadcast", { event: "read" }, ({ payload }) => {
            const { by, read_at } = payload as { by: Who; read_at: string };
            if (by === s.who) return;
            setMessages((prev) => prev.map((m) => (m.sender === s.who && !m.read_at ? { ...m, read_at } : m)));
          })
          .on("broadcast", { event: "heart" }, ({ payload }) => {
            const { id, hearted } = payload as { id: string; hearted: boolean };
            setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, hearted } : m)));
          })
          .on("presence", { event: "sync" }, syncPresence)
          .on("presence", { event: "leave" }, ({ key }) => { if (key === other(s.who)) setLastSeen(new Date()); syncPresence(); })
          .subscribe(async (st) => {
            if (st === "SUBSCRIBED") {
              setStatus("online");
              await ch.track({ at: new Date().toISOString() });
              loadLatest().catch(() => {});
            } else if (st === "CHANNEL_ERROR" || st === "TIMED_OUT") setStatus("reconnecting");
            else if (st === "CLOSED") setStatus("offline");
          });
      } catch (e) {
        if (!cancelled) { setStatus("offline"); setError((e as Error).message); }
      }
    })();

    const onOnline = () => { setStatus("reconnecting"); loadLatest().then(() => setStatus("online")).catch(() => {}); };
    const onOffline = () => setStatus("offline");
    const onVisible = () => { if (document.visibilityState === "visible") { markRead(); loadLatest().catch(() => {}); } };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      document.removeEventListener("visibilitychange", onVisible);
      channel.current?.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sendTyping = useCallback(() => {
    const now = Date.now();
    if (now - lastTypingSent.current < 1500 || !channel.current) return;
    lastTypingSent.current = now;
    channel.current.send({ type: "broadcast", event: "typing", payload: { who: whoRef.current } }).catch(() => {});
  }, []);

  const send = useCallback(
    async (content: string, image?: { path: string; previewUrl: string }) => {
      const w = whoRef.current; if (!w) return;
      const text = content.trim(); if (!text && !image) return;
      const tempId = "tmp-" + Math.random().toString(36).slice(2);
      const optimistic: Message = {
        id: tempId, sender: w, type: image ? "image" : "text", content: text || "📷",
        image_url: image?.previewUrl, hearted: false, read_at: null, created_at: new Date().toISOString(), pending: true,
      };
      setMessages((m) => [...m, optimistic]);
      try {
        const j = await api<{ message: Message }>("/api/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: text || "📷", type: image ? "image" : "text", image_path: image?.path }),
        });
        setMessages((m) => m.map((x) => (x.id === tempId ? j.message : x)));
      } catch (e) {
        setMessages((m) => m.map((x) => (x.id === tempId ? { ...x, pending: false, failed: true } : x)));
        setError((e as Error).message);
      }
    },
    [api],
  );

  const uploadImage = useCallback(
    async (file: File) => {
      const fd = new FormData(); fd.append("file", file);
      const j = await api<{ path: string }>("/api/upload", { method: "POST", body: fd });
      await send("", { path: j.path, previewUrl: URL.createObjectURL(file) });
    },
    [api, send],
  );

  const toggleHeart = useCallback(
    async (m: Message) => {
      if (m.pending || m.failed) return;
      const hearted = !m.hearted;
      setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, hearted } : x)));
      try { await api("/api/messages", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: m.id, hearted }) }); }
      catch { setMessages((prev) => prev.map((x) => (x.id === m.id ? { ...x, hearted: !hearted } : x))); }
    },
    [api],
  );

  const retry = useCallback(
    (m: Message) => { setMessages((prev) => prev.filter((x) => x.id !== m.id)); send(m.content); },
    [send],
  );

  const logout = useCallback(async () => {
    await fetch("/api/logout", { method: "POST" }).catch(() => {});
    window.location.href = "/";
  }, []);

  return { who, messages, status, partnerOnline, partnerTyping, lastSeen, error, hasMore, send, sendTyping, uploadImage, toggleHeart, retry, loadOlder, logout, clearError: () => setError(null) };
}
