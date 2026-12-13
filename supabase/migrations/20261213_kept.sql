-- What people who said yes to helping test Everything send (src/lib/keep.ts through supabase/functions/keep), for
-- Julian to look at (public/looks.html): what they asked for, the journey's questions and their answers in words, every
-- version of the apps made for them, the changes and ideas they asked for, and how they use their apps (taps, saves,
-- time). Never what they save inside their apps. Closed to the app's public key: only the keep function reads and
-- writes it. Rows older than a year are removed by the function itself.
create table if not exists public.kept (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  code text not null default '',
  device text not null,
  kind text not null check (kind in ('wish', 'journey', 'app', 'change', 'idea', 'usage', 'stop')),
  tool text not null default '',
  words text,
  data jsonb,
  html text
);
create index if not exists kept_device_at on public.kept (device, at desc);
create index if not exists kept_at on public.kept (at desc);
alter table public.kept enable row level security;
revoke all on public.kept from anon, authenticated;

-- The key for Julian's private page. Made here, read only by the keep function.
insert into public.settings (key, value)
values ('keep', jsonb_build_object('secret', replace(gen_random_uuid()::text, '-', '')))
on conflict (key) do nothing;
