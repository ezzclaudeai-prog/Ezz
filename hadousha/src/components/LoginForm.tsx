"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { NAMES, type Who } from "@/lib/types";

export default function LoginForm() {
  const router = useRouter();
  const [who, setWho] = useState<Who>("hadousha");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!password.trim()) { setError("اكتب كلمة المرور ❤️"); return; }
    setBusy(true); setError(null);
    try {
      const r = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ who, password }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setError(j.error ?? "صار خطأ… جرّب تاني ❤️"); return; }
      sessionStorage.setItem("welcome", "1");
      router.replace("/chat");
      router.refresh();
    } catch {
      setError("يبدو أن الاتصال انقطع… جرّب تاني ❤️");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="glass w-full max-w-sm rounded-3xl p-6 pop">
      <p className="mb-3 text-center text-sm text-[color:var(--muted)]">مين داخل؟</p>
      <div className="mb-5 grid grid-cols-2 gap-2 rounded-2xl bg-white/5 p-1">
        {(["hadousha", "ezz"] as Who[]).map((w) => (
          <button
            key={w}
            type="button"
            onClick={() => setWho(w)}
            className={`rounded-xl px-3 py-3 text-base font-semibold transition ${
              who === w ? "bg-white/15 text-[color:var(--gold)] shadow-inner" : "text-[color:var(--muted)]"
            }`}
          >
            {NAMES[w]}
          </button>
        ))}
      </div>

      <label className="block text-sm text-[color:var(--muted)]" htmlFor="pw">كلمة المرور</label>
      <input
        id="pw"
        type="password"
        inputMode="text"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && submit()}
        className="mt-1 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3.5 text-lg text-[color:var(--ink)] placeholder:text-white/25"
        placeholder="••••••••"
        dir="ltr"
      />

      {error && (
        <p role="alert" className="mt-3 rounded-xl bg-[color:var(--rose)]/15 px-3 py-2 text-center text-sm text-[color:var(--rose-soft)]">
          {error}
        </p>
      )}

      <button type="button" onClick={submit} disabled={busy} className="btn-love mt-5 w-full rounded-2xl py-3.5 text-lg font-bold">
        {busy ? "لحظة…" : "دخول ❤️"}
      </button>
    </div>
  );
}
