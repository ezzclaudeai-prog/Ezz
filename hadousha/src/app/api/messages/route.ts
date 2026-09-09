import { NextResponse } from "next/server";
import { requireSession, isResponse } from "@/lib/auth";
import { roomName } from "@/lib/session";
import { admin, broadcast, signImage } from "@/lib/supabase-admin";
import type { Message } from "@/lib/types";

export const dynamic = "force-dynamic";

async function withUrls(rows: Record<string, unknown>[]): Promise<Message[]> {
  return Promise.all(
    rows.map(async (r) => ({ ...(r as unknown as Message), image_url: await signImage(r.image_path as string | null) })),
  );
}

export async function GET(req: Request) {
  const s = await requireSession();
  if (isResponse(s)) return s;
  const before = new URL(req.url).searchParams.get("before");
  let q = admin().from("messages").select("*").order("created_at", { ascending: false }).limit(60);
  if (before) q = q.lt("created_at", before);
  const { data, error } = await q;
  if (error) return NextResponse.json({ error: "تعذّر تحميل الرسائل، جرّب مرة ثانية ❤️" }, { status: 500 });
  return NextResponse.json({ messages: await withUrls((data as Record<string, unknown>[]).reverse()) });
}

export async function POST(req: Request) {
  const s = await requireSession();
  if (isResponse(s)) return s;
  let body: { content?: string; type?: string; image_path?: string } = {};
  try { body = await req.json(); } catch { /* ignore */ }
  const type = body.type === "image" ? "image" : "text";
  const content = (body.content ?? "").toString().trim().slice(0, 4000);
  if (!content) return NextResponse.json({ error: "الرسالة فاضية ❤️" }, { status: 400 });
  if (type === "image" && !/^[a-z]+\/[0-9]{13}-[a-f0-9]{16}\.(jpg|png|webp|gif)$/.test(body.image_path ?? ""))
    return NextResponse.json({ error: "الصورة غير صالحة" }, { status: 400 });

  const { data, error } = await admin()
    .from("messages")
    .insert({ sender: s.who, type, content, image_path: type === "image" ? body.image_path : null })
    .select("*")
    .single();
  if (error || !data) return NextResponse.json({ error: "ما قدرنا نرسل الرسالة… جرّب تاني ❤️" }, { status: 500 });

  const [msg] = await withUrls([data as Record<string, unknown>]);
  await broadcast(await roomName(), "message", msg);
  return NextResponse.json({ message: msg });
}

/** Toggle heart reaction on a message */
export async function PATCH(req: Request) {
  const s = await requireSession();
  if (isResponse(s)) return s;
  let body: { id?: string; hearted?: boolean } = {};
  try { body = await req.json(); } catch { /* ignore */ }
  if (!body.id || typeof body.hearted !== "boolean") return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 });
  const { error } = await admin().from("messages").update({ hearted: body.hearted }).eq("id", body.id);
  if (error) return NextResponse.json({ error: "تعذّر التفاعل" }, { status: 500 });
  await broadcast(await roomName(), "heart", { id: body.id, hearted: body.hearted });
  return NextResponse.json({ ok: true });
}
