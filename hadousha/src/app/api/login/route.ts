import { NextResponse } from "next/server";
import { COOKIE, cookieOptions, createToken, safeEqual } from "@/lib/session";

// Simple in-memory throttle per instance (best effort on serverless)
const attempts = new Map<string, { n: number; t: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const a = attempts.get(ip) ?? { n: 0, t: Date.now() };
  if (Date.now() - a.t > 10 * 60_000) { a.n = 0; a.t = Date.now(); }
  if (a.n >= 8) return NextResponse.json({ error: "محاولات كثيرة… جرّب بعد شوية ❤️" }, { status: 429 });

  let body: { password?: string; who?: string } = {};
  try { body = await req.json(); } catch { /* ignore */ }
  const who = body.who === "ezz" || body.who === "hadousha" ? body.who : null;
  const password = typeof body.password === "string" ? body.password : "";
  const expected = process.env.PRIVATE_PASSWORD;
  if (!expected) return NextResponse.json({ error: "الموقع غير مُعدّ بعد (PRIVATE_PASSWORD مفقود)" }, { status: 500 });

  if (!who || !(await safeEqual(password, expected))) {
    a.n++; attempts.set(ip, a);
    return NextResponse.json({ error: "كلمة المرور غير صحيحة ❤️" }, { status: 401 });
  }
  attempts.delete(ip);
  const res = NextResponse.json({ ok: true, who });
  res.cookies.set(COOKIE, await createToken(who), cookieOptions);
  return res;
}
