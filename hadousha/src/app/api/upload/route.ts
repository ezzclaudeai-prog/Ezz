import { NextResponse } from "next/server";
import { requireSession, isResponse } from "@/lib/auth";
import { admin } from "@/lib/supabase-admin";

const MAX = 5 * 1024 * 1024;
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

// Check the real bytes, not just the declared mime type
function sniff(b: Uint8Array): string | null {
  if (b[0] === 0xff && b[1] === 0xd8) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return "image/gif";
  if (b[0] === 0x52 && b[1] === 0x49 && b[8] === 0x57 && b[9] === 0x45) return "image/webp";
  return null;
}

export async function POST(req: Request) {
  const s = await requireSession();
  if (isResponse(s)) return s;
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "ما في صورة" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ error: "الصورة كبيرة، الحد 5 ميجا ❤️" }, { status: 413 });
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniff(bytes);
  if (!mime) return NextResponse.json({ error: "نوع الملف غير مدعوم (JPG, PNG, WEBP, GIF)" }, { status: 415 });

  const rand = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(16).padStart(2, "0")).join("");
  const path = `${s.who}/${Date.now()}-${rand}.${EXT[mime]}`;
  const { error } = await admin().storage.from("chat-images").upload(path, bytes, { contentType: mime, upsert: false });
  if (error) return NextResponse.json({ error: "فشل رفع الصورة… جرّب تاني ❤️" }, { status: 500 });
  return NextResponse.json({ path });
}
