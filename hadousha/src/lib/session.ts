import type { Who } from "./types";

export const COOKIE = "hs_session";
const DAYS = 90;

const enc = new TextEncoder();
const b64 = (buf: ArrayBuffer | Uint8Array) =>
  btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

async function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 16) throw new Error("SESSION_SECRET is missing or too short");
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export interface Session { who: Who; exp: number }

export async function createToken(who: Who): Promise<string> {
  const payload = b64(enc.encode(JSON.stringify({ who, exp: Date.now() + DAYS * 864e5 })));
  const sig = b64(await crypto.subtle.sign("HMAC", await key(), enc.encode(payload)));
  return `${payload}.${sig}`;
}

export async function verifyToken(token?: string | null): Promise<Session | null> {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  try {
    const ok = await crypto.subtle.verify("HMAC", await key(), unb64(sig), enc.encode(payload));
    if (!ok) return null;
    const s = JSON.parse(new TextDecoder().decode(unb64(payload))) as Session;
    if (s.exp < Date.now() || (s.who !== "ezz" && s.who !== "hadousha")) return null;
    return s;
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: DAYS * 86400,
};

/** Constant-time string compare (prevents timing attacks on the password). */
export async function safeEqual(a: string, b: string) {
  const [ha, hb] = await Promise.all([a, b].map((s) => crypto.subtle.digest("SHA-256", enc.encode(s))));
  const x = new Uint8Array(ha), y = new Uint8Array(hb);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0 && a.length === b.length;
}

/** Room name shared with the client after login: derived from ROOM_SECRET, never the secret itself. */
export async function roomName() {
  const secret = process.env.ROOM_SECRET;
  if (!secret) throw new Error("ROOM_SECRET is missing");
  const h = await crypto.subtle.digest("SHA-256", enc.encode("room:" + secret));
  return "room_" + b64(h).slice(0, 24);
}
