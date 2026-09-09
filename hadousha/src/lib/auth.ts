import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { COOKIE, verifyToken, type Session } from "./session";

export async function requireSession(): Promise<Session | NextResponse> {
  const jar = await cookies();
  const s = await verifyToken(jar.get(COOKIE)?.value);
  if (!s) return NextResponse.json({ error: "انتهت الجلسة، سجّل دخولك من جديد ❤️" }, { status: 401 });
  return s;
}

export const isResponse = (x: unknown): x is NextResponse => x instanceof NextResponse;
