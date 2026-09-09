"use client";
import { NAMES, other, type Who } from "@/lib/types";
import { fmtAgo } from "@/lib/format";
import type { Status } from "@/lib/useChat";

interface Props { who: Who; partnerOnline: boolean; partnerTyping: boolean; lastSeen: Date | null; status: Status; onLogout: () => void }

export default function Header({ who, partnerOnline, partnerTyping, lastSeen, status, onLogout }: Props) {
  const partner = other(who);
  const her = partner === "hadousha";
  let sub: React.ReactNode;
  if (status === "reconnecting") sub = <span className="text-[color:var(--peach)]">يبدو أن الاتصال انقطع… نحاول نرجعك ❤️</span>;
  else if (status === "offline") sub = <span className="text-[color:var(--rose-soft)]">لا يوجد اتصال بالإنترنت</span>;
  else if (partnerTyping) sub = <span className="text-[color:var(--lilac)]">{her ? "تكتب الآن…" : "يكتب الآن…"}</span>;
  else if (partnerOnline) sub = <span className="flex items-center gap-1.5 text-[color:var(--mint)]"><i className="online-dot inline-block h-2 w-2 rounded-full bg-[color:var(--mint)]" />{her ? "متصلة الآن" : "متصل الآن"}</span>;
  else sub = <span className="text-[color:var(--muted)]">{lastSeen ? fmtAgo(lastSeen) : (her ? "غير متصلة الآن" : "غير متصل الآن")}</span>;

  return (
    <header className="glass sticky top-0 z-20 flex items-center gap-3 px-4 py-3" style={{ paddingTop: "calc(env(safe-area-inset-top) + 0.75rem)" }}>
      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[color:var(--rose)] to-[color:var(--lilac)] text-xl shadow-lg shadow-pink-900/40">
        {her ? "🌸" : "🌙"}
      </div>
      <div className="min-w-0 flex-1">
        <h1 className="font-display truncate text-xl leading-tight">حبيبتي هدووووشه ❤️</h1>
        <p className="truncate text-xs">
          <span className="text-[color:var(--gold)]">{NAMES[partner]}</span>
          <span className="mx-1.5 text-white/30">·</span>
          {sub}
        </p>
      </div>
      <button
        onClick={onLogout}
        title="خروج"
        aria-label="تسجيل الخروج"
        className="rounded-full p-2.5 text-[color:var(--muted)] transition hover:bg-white/10 hover:text-[color:var(--ink)]"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
      </button>
    </header>
  );
}
