# حبيبتي هدووووشه ❤️ — our private two-person chat

A tiny, private, real-time messenger for exactly two people. Dark romantic UI, Arabic/RTL first, mobile first, installable as a PWA, and free to run 24/7.

## Stack
- **Next.js 15 + TypeScript + Tailwind v4** (frontend + API routes)
- **Supabase (free tier)**: Postgres for messages, Realtime for live delivery / typing / presence, private Storage bucket for images
- **Vercel (free Hobby plan)**: hosting, always on, HTTPS

## How authentication works
- One shared password lives in the server env var `PRIVATE_PASSWORD`. It is **never** sent to the browser or committed to git.
- `/api/login` compares it in constant time and sets an **httpOnly, signed (HMAC-SHA256) cookie** valid for 90 days. Each person picks who they are (عز / هدوووشه) so bubbles land on the correct side.
- `middleware.ts` blocks `/chat` without a valid cookie; every API route re-verifies it.
- Basic brute-force throttling on the login route.

## How the database works
`supabase/schema.sql` creates one table, `messages` (id, sender, type, content, image_path, hearted, read_at, created_at) with indexes, **RLS enabled and all access revoked from `anon`/`authenticated`**. Only the server (service-role key, server-only env var) can read or write. Nothing is publicly readable.

## How realtime works
- The browser subscribes (with the public anon key) to a Supabase Realtime channel whose name is derived from `ROOM_SECRET` and only handed out after login. It carries **broadcast** events (new messages, hearts, read receipts, typing) and **presence** (online / last seen).
- When the server stores a message it also pushes it to the channel over Supabase's HTTP broadcast endpoint, so both phones update instantly. supabase-js reconnects automatically; the app re-syncs history whenever the connection or the tab comes back.

## Environment variables
| name | where | meaning |
|---|---|---|
| `PRIVATE_PASSWORD` | server | the shared password |
| `SESSION_SECRET` | server | 32+ random chars, signs the cookie (`openssl rand -hex 32`) |
| `ROOM_SECRET` | server | random string, names the private realtime room (`openssl rand -hex 16`) |
| `SUPABASE_SERVICE_ROLE_KEY` | server | Supabase → Project Settings → API → service_role |
| `NEXT_PUBLIC_SUPABASE_URL` | public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Supabase anon key |

Copy `.env.example` → `.env.local` for local development. Never commit `.env.local`.

## Run locally
```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
```

## Deploy (about 10 minutes, all free)
1. **Supabase** → New project (free). SQL Editor → paste `supabase/schema.sql` → Run.
   Project Settings → API: copy URL, anon key, service_role key.
2. **GitHub** → create a private repo, push this folder (secrets are git-ignored).
3. **Vercel** → Add New Project → import the repo → add the six env vars above → Deploy.
   Name the project `ezz-hadousha` to get `ezz-hadousha.vercel.app`.
4. Open the URL on both phones → choose your name → enter the password → "Add to Home Screen".

## Change the password safely
Vercel → Project → Settings → Environment Variables → edit `PRIVATE_PASSWORD` → Redeploy. To log both devices out at once, also rotate `SESSION_SECRET`.

## Reset / recreate Supabase
Delete the project in Supabase, create a new one, run `schema.sql` again, update the three Supabase env vars in Vercel, redeploy. (History is lost with the old project.)

## Troubleshooting
- **"الموقع غير مُعدّ بعد"** → `PRIVATE_PASSWORD` is missing in Vercel.
- **Messages send but don't appear on the other phone** → check `NEXT_PUBLIC_SUPABASE_*` are set in Vercel and Realtime is enabled in Supabase (it is by default).
- **Images fail** → make sure `schema.sql` ran (it creates the private `chat-images` bucket) and the file is ≤5 MB JPG/PNG/WEBP/GIF.
- **Logged out unexpectedly** → cookie expired (90 days) or `SESSION_SECRET` was changed.
- **Free-tier note** → Supabase pauses projects after about 7 days of *zero* activity; opening the dashboard resumes it. Normal daily chatting keeps it awake.
