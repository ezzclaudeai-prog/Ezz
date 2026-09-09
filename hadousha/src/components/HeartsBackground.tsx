"use client";
import { useMemo } from "react";

const COLORS = ["#e2467a", "#ff8fb1", "#ffb98a", "#b58cff", "#efc77c"];

export default function HeartsBackground({ count = 14 }: { count?: number }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: (i * 37 + 11) % 100,
        size: 10 + ((i * 7) % 14),
        dur: 14 + ((i * 5) % 12),
        delay: -((i * 3) % 14),
        color: COLORS[i % COLORS.length],
      })),
    [count],
  );
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {hearts.map((h, i) => (
        <span
          key={i}
          className="heart"
          style={{ left: `${h.left}%`, fontSize: h.size, animationDuration: `${h.dur}s`, animationDelay: `${h.delay}s`, color: h.color }}
        >
          ❤
        </span>
      ))}
    </div>
  );
}
