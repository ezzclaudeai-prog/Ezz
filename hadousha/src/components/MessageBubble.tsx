"use client";
import { useState } from "react";
import type { Message } from "@/lib/types";
import { fmtTime } from "@/lib/format";

interface Props { m: Message; mine: boolean; onHeart: () => void; onRetry: () => void }

export default function MessageBubble({ m, mine, onHeart, onRetry }: Props) {
  const [zoom, setZoom] = useState(false);
  return (
    <div className={`pop flex ${mine ? "justify-start" : "justify-end"}`} dir="rtl">
      <div className={`relative max-w-[82%] sm:max-w-[65%] ${mine ? "bubble-me" : "bubble-her"} px-3.5 py-2.5 ${m.failed ? "opacity-70 ring-1 ring-[color:var(--rose-soft)]" : ""}`}
        onDoubleClick={onHeart}>
        {m.type === "image" && m.image_url && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.image_url} alt="صورة" loading="lazy" onClick={() => setZoom(true)}
              className="mb-1.5 max-h-80 w-full cursor-zoom-in rounded-2xl object-cover" />
            {zoom && (
              <div className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-3" onClick={() => setZoom(false)}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.image_url} alt="صورة" className="max-h-full max-w-full rounded-xl" />
              </div>
            )}
          </>
        )}
        {!(m.type === "image" && m.content === "📷") && (
          <p className="whitespace-pre-wrap break-words text-[15.5px] leading-relaxed">{m.content}</p>
        )}
        <div className={`mt-1 flex items-center gap-1.5 text-[11px] ${mine ? "text-white/70" : "text-[color:var(--muted)]"}`}>
          <span>{fmtTime(m.created_at)}</span>
          {mine && !m.failed && (
            <span className={m.read_at ? "text-[color:var(--mint)]" : ""} title={m.read_at ? "تمت القراءة" : m.pending ? "جارٍ الإرسال" : "تم الإرسال"}>
              {m.pending ? "◌" : m.read_at ? "✓✓" : "✓"}
            </span>
          )}
          {m.failed && (
            <button onClick={onRetry} className="text-[color:var(--rose-soft)] underline">فشل الإرسال · أعد المحاولة</button>
          )}
        </div>
        <button
          onClick={onHeart}
          aria-label="قلب"
          className={`absolute -bottom-3 ${mine ? "left-2" : "right-2"} grid h-6 w-6 place-items-center rounded-full bg-[color:var(--night-2)] text-xs shadow transition ${
            m.hearted ? "scale-110 opacity-100" : "opacity-0 hover:opacity-80 focus:opacity-100"
          }`}
        >
          {m.hearted ? "❤️" : "🤍"}
        </button>
      </div>
    </div>
  );
}
