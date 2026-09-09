"use client";
import { useEffect, useRef, useState } from "react";
import { useChat } from "@/lib/useChat";
import { fmtDay } from "@/lib/format";
import Header from "./Header";
import MessageBubble from "./MessageBubble";
import MessageInput from "./MessageInput";
import LoadingScreen from "./LoadingScreen";
import HeartsBackground from "./HeartsBackground";

export default function ChatRoom() {
  const c = useChat();
  const list = useRef<HTMLDivElement>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const [welcome, setWelcome] = useState(false);
  const [unread, setUnread] = useState(0);
  const [atBottom, setAtBottom] = useState(true);
  const prevLen = useRef(0);

  useEffect(() => {
    if (sessionStorage.getItem("welcome")) {
      sessionStorage.removeItem("welcome");
      setWelcome(true);
      const t = setTimeout(() => setWelcome(false), 3200);
      return () => clearTimeout(t);
    }
  }, []);

  // auto-scroll on new messages if user is near bottom; otherwise count unread
  useEffect(() => {
    const grew = c.messages.length > prevLen.current;
    prevLen.current = c.messages.length;
    if (!grew) return;
    const last = c.messages[c.messages.length - 1];
    if (atBottom || last?.sender === c.who) {
      bottom.current?.scrollIntoView({ behavior: prevLen.current < 5 ? "auto" : "smooth" });
      setUnread(0);
    } else if (last && last.sender !== c.who) {
      setUnread((n) => n + 1);
    }
  }, [c.messages, atBottom, c.who]);

  useEffect(() => { if (c.partnerTyping && atBottom) bottom.current?.scrollIntoView({ behavior: "smooth" }); }, [c.partnerTyping, atBottom]);

  function onScroll() {
    const el = list.current; if (!el) return;
    const near = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    setAtBottom(near); if (near) setUnread(0);
    if (el.scrollTop < 40 && c.hasMore) {
      const h = el.scrollHeight;
      c.loadOlder().then(() => requestAnimationFrame(() => { el.scrollTop = el.scrollHeight - h; }));
    }
  }

  if (!c.who) return <LoadingScreen text={c.status === "offline" ? (c.error ?? "يبدو أن الاتصال انقطع… نحاول نرجعك ❤️") : undefined} />;

  const her = c.who === "ezz"; // partner is her
  let lastDay = "";

  return (
    <div className="relative flex h-dvh flex-col">
      <HeartsBackground count={8} />
      <Header who={c.who} partnerOnline={c.partnerOnline} partnerTyping={c.partnerTyping} lastSeen={c.lastSeen} status={c.status} onLogout={c.logout} />

      {welcome && (
        <div className="pop pointer-events-none absolute left-1/2 top-24 z-30 -translate-x-1/2 rounded-full bg-gradient-to-l from-[color:var(--rose)] to-[color:var(--lilac)] px-5 py-2 text-sm font-semibold shadow-lg">
          أهلًا بك في مكاننا الصغير ❤️
        </div>
      )}
      {c.error && (
        <div className="absolute left-1/2 top-24 z-30 -translate-x-1/2 rounded-2xl bg-[color:var(--night-2)] px-4 py-2 text-sm text-[color:var(--rose-soft)] shadow-lg ring-1 ring-[color:var(--rose)]/40" onClick={c.clearError}>
          {c.error}
        </div>
      )}

      <div ref={list} onScroll={onScroll} className="scroll-soft relative z-10 flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {c.messages.length === 0 && (
          <div className="grid h-full place-items-center text-center">
            <div>
              <div className="text-5xl">💌</div>
              <p className="mt-3 text-[color:var(--muted)]">لسه ما بدأنا نحكي هنا… اكتب أول شيء ❤️</p>
            </div>
          </div>
        )}
        {c.messages.map((m) => {
          const day = fmtDay(m.created_at);
          const sep = day !== lastDay; lastDay = day;
          return (
            <div key={m.id} className="space-y-3">
              {sep && <div className="sticky top-1 z-10 mx-auto w-fit rounded-full bg-black/40 px-3 py-1 text-[11px] text-[color:var(--gold)] backdrop-blur">{day}</div>}
              <MessageBubble m={m} mine={m.sender === c.who} onHeart={() => c.toggleHeart(m)} onRetry={() => c.retry(m)} />
            </div>
          );
        })}
        {c.partnerTyping && (
          <div className="flex justify-end" dir="rtl">
            <div className="bubble-her flex items-center gap-1 px-4 py-3">
              <span className="typing-dot h-2 w-2 rounded-full bg-[color:var(--lilac)]" />
              <span className="typing-dot h-2 w-2 rounded-full bg-[color:var(--lilac)]" />
              <span className="typing-dot h-2 w-2 rounded-full bg-[color:var(--lilac)]" />
            </div>
          </div>
        )}
        <div ref={bottom} />
      </div>

      {unread > 0 && !atBottom && (
        <button onClick={() => { bottom.current?.scrollIntoView({ behavior: "smooth" }); setUnread(0); }}
          className="btn-love absolute bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full px-4 py-2 text-sm font-bold">
          {unread} رسالة جديدة {her ? "منها" : "منه"} ↓
        </button>
      )}

      <MessageInput onSend={c.send} onTyping={c.sendTyping} onImage={c.uploadImage} disabled={c.status === "offline"} />
    </div>
  );
}
