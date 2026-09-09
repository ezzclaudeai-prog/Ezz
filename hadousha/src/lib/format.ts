const ar = "ar-EG";
export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString(ar, { hour: "numeric", minute: "2-digit" });

export function fmtDay(iso: string) {
  const d = new Date(iso), now = new Date();
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (same(d, now)) return "اليوم";
  if (same(d, y)) return "أمس";
  return d.toLocaleDateString(ar, { weekday: "long", day: "numeric", month: "long" });
}

export function fmtAgo(d: Date) {
  const m = Math.round((Date.now() - d.getTime()) / 60000);
  if (m < 1) return "آخر ظهور قبل لحظات";
  if (m < 60) return `آخر ظهور منذ ${m} دقيقة`;
  const h = Math.round(m / 60);
  if (h < 24) return `آخر ظهور منذ ${h} ساعة`;
  return `آخر ظهور ${fmtDay(d.toISOString())}`;
}
