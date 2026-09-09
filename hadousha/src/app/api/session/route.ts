import { NextResponse } from "next/server";
import { requireSession, isResponse } from "@/lib/auth";
import { roomName } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const s = await requireSession();
  if (isResponse(s)) return s;
  return NextResponse.json({ who: s.who, room: await roomName() });
}
