import { NextResponse } from "next/server";
import { requireSession, isResponse } from "@/lib/auth";
import { roomName } from "@/lib/session";
import { admin, broadcast } from "@/lib/supabase-admin";
import { other } from "@/lib/types";

/** Mark all messages from the other person as read */
export async function POST() {
  const s = await requireSession();
  if (isResponse(s)) return s;
  const now = new Date().toISOString();
  const { data } = await admin()
    .from("messages")
    .update({ read_at: now })
    .eq("sender", other(s.who))
    .is("read_at", null)
    .select("id");
  if (data && data.length) await broadcast(await roomName(), "read", { by: s.who, read_at: now });
  return NextResponse.json({ ok: true, count: data?.length ?? 0 });
}
