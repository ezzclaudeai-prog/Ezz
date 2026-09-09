import HeartsBackground from "@/components/HeartsBackground";
import LoginForm from "@/components/LoginForm";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      <HeartsBackground />
      <div className="relative z-10 mb-8 text-center">
        <span className="beat mb-4 inline-block text-5xl" aria-hidden>❤️</span>
        <h1 className="font-display glow-title text-4xl leading-relaxed text-[color:var(--ink)] sm:text-5xl">
          حبيبتي هدووووشه ❤️
        </h1>
        <p className="mt-3 text-base text-[color:var(--muted)]">مكاننا الصغير، لنا نحن الاثنين فقط.</p>
        <p className="text-xs text-white/30">Our little place, just for us.</p>
      </div>
      <div className="relative z-10 w-full max-w-sm">
        <LoginForm />
      </div>
    </main>
  );
}
