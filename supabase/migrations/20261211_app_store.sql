-- The App Store build (0.13): a daily cap per phone for a code everyone shares, and a place for reports.

-- A tester's code has one daily cap for that person. The App Store build's code is shared by everyone who installs it,
-- so it also has a cap per phone (device_calls). Null means no cap per phone.
alter table public.link_codes add column if not exists device_calls integer check (device_calls between 0 and 500);
comment on column public.link_codes.device_calls is 'If set, also a daily cap on calls per device: for a code everyone shares, like the App Store build''s.';
create index if not exists ai_calls_code_device_at_idx on public.ai_calls (code, device, at desc);

-- Today's use, for the limits: calls by this code, money spent by everyone, and calls by this code from this phone.
create or replace function public.ai_today_dev(p_code text, p_device text)
returns table (mine integer, spent numeric, dev integer)
language sql
stable
set search_path = ''
as $$
  select count(*) filter (where c.code = p_code)::integer,
         coalesce(sum(c.cost_usd), 0),
         count(*) filter (where c.code = p_code and c.device = p_device)::integer
  from public.ai_calls c
  where c.at >= date_trunc('day', now());
$$;
revoke all on function public.ai_today_dev(text, text) from public, anon, authenticated;

-- Reports from the Report button. Written only by the report function; read by Julian.
create table if not exists public.reports (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  code text not null default '',
  device text not null default '',
  what text not null check (what in ('app', 'tool')),
  reason text not null check (reason in ('harm', 'broken', 'other')),
  note text,
  name text,
  body text
);
comment on table public.reports is 'Reports people send from the app (the Report button): what was reported, why, and any words added. Never what they saved inside it.';
create index if not exists reports_at_idx on public.reports (at desc);
create index if not exists reports_device_at_idx on public.reports (device, at desc);
alter table public.reports enable row level security;
-- No policies on purpose: the key that ships in the app can read and write nothing here.
revoke all on public.reports from anon, authenticated;

-- Not run here, and waiting for Julian's yes: the App Store build's shared code, a few apps a day per phone (an app is
-- about three calls), inside the daily spend cap.
-- insert into public.link_codes (code, note, owner, ai, daily_calls, device_calls)
-- values ('app-ios', 'The App Store build: everyone who installs it, limited per phone', false, true, 600, 12);
