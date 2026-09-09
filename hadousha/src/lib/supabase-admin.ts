import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Loose = SupabaseClient<any, "public", any>;
let cached: Loose | null = null;

/** Service-role client. SERVER ONLY. Never import this from a client component. */
export function admin() {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase env vars are missing");
  cached = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return cached as Loose;
}

/** Push an event to the private realtime room over HTTP (works from serverless). */
export async function broadcast(room: string, event: string, payload: unknown) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  try {
    await fetch(`${url}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: key, Authorization: `Bearer ${key}` },
      body: JSON.stringify({ messages: [{ topic: room, event, payload }] }),
    });
  } catch (e) {
    console.error("broadcast failed", e);
  }
}

export async function signImage(path?: string | null) {
  if (!path) return null;
  const { data } = await admin().storage.from("chat-images").createSignedUrl(path, 60 * 60 * 24 * 7);
  return data?.signedUrl ?? null;
}
