-- ============================================================
--  حبيبتي هدووووشه ❤️  — database schema
--  Run this once in Supabase: SQL Editor -> New query -> Run
-- ============================================================

create extension if not exists pgcrypto;

create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  sender      text not null check (sender in ('ezz', 'hadousha')),
  type        text not null default 'text' check (type in ('text', 'image')),
  content     text not null check (char_length(content) between 1 and 4000),
  image_path  text,
  hearted     boolean not null default false,
  read_at     timestamptz,
  created_at  timestamptz not null default now()
);

create index if not exists messages_created_at_idx on public.messages (created_at desc);
create index if not exists messages_unread_idx on public.messages (sender, read_at) where read_at is null;

-- Lock the table down completely. Only the server (service role) can touch it.
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;

-- Private image bucket (no public URLs; the server issues signed URLs)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('chat-images', 'chat-images', false, 5242880,
        array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update
  set public = false, file_size_limit = 5242880,
      allowed_mime_types = array['image/jpeg','image/png','image/webp','image/gif'];
