export default function LoadingScreen({ text = "نجهّز مكاننا الصغير…" }: { text?: string }) {
  return (
    <div className="grid min-h-dvh place-items-center">
      <div className="text-center">
        <div className="beat text-6xl">❤️</div>
        <p className="mt-4 font-display text-2xl glow-title">حبيبتي هدووووشه</p>
        <p className="mt-2 text-sm text-[color:var(--muted)]">{text}</p>
      </div>
    </div>
  );
}
