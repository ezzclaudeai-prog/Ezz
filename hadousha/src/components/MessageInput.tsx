"use client";
import { useRef, useState } from "react";
import EmojiPicker from "./EmojiPicker";

interface Props { onSend: (text: string) => void; onTyping: () => void; onImage: (f: File) => Promise<void>; disabled?: boolean }

export default function MessageInput({ onSend, onTyping, onImage, disabled }: Props) {
  const [text, setText] = useState("");
  const [emoji, setEmoji] = useState(false);
  const [uploading, setUploading] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);
  const file = useRef<HTMLInputElement>(null);

  function submit() {
    const t = text.trim();
    if (!t || disabled) return;
    onSend(t); setText(""); setEmoji(false);
    if (ta.current) { ta.current.style.height = "auto"; ta.current.focus(); }
  }
  function grow(el: HTMLTextAreaElement) { el.style.height = "auto"; el.style.height = Math.min(el.scrollHeight, 140) + "px"; }

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; e.target.value = "";
    if (!f) return;
    setUploading(true);
    try { await onImage(f); } finally { setUploading(false); }
  }

  return (
    <div className="glass sticky bottom-0 z-20" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      {emoji && <EmojiPicker onPick={(e) => { setText((t) => t + e); ta.current?.focus(); }} />}
      <div className="flex items-end gap-2 px-3 py-2">
        <button type="button" onClick={() => setEmoji((v) => !v)} aria-label="إيموجي"
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full text-xl transition hover:bg-white/10 ${emoji ? "bg-white/10" : ""}`}>😊</button>
        <textarea
          ref={ta}
          rows={1}
          value={text}
          disabled={disabled}
          placeholder="اكتب رسالة ❤️"
          enterKeyHint="send"
          onChange={(e) => { setText(e.target.value); grow(e.target); onTyping(); }}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
          className="scroll-soft max-h-[140px] min-h-[44px] flex-1 resize-none rounded-2xl border border-white/10 bg-black/30 px-4 py-2.5 text-base leading-relaxed placeholder:text-white/30"
        />
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden onChange={pick} />
        <button type="button" onClick={() => file.current?.click()} disabled={disabled || uploading} aria-label="إرسال صورة"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[color:var(--muted)] transition hover:bg-white/10 disabled:opacity-50">
          {uploading ? <span className="beat">📷</span> : (
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          )}
        </button>
        <button type="button" onClick={submit} disabled={disabled || !text.trim()} aria-label="إرسال"
          className="btn-love grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ transform: "scaleX(-1)" }}><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
        </button>
      </div>
    </div>
  );
}
