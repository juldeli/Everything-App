-- The internet and the AI for the apps the AI writes (functions/net, 0.14.0).

-- Lookups and AI calls are counted per phone per day, so one app in a loop cannot make thousands of requests.
-- AI calls are also written to ai_calls with their cost, as every AI call is.
create table if not exists public.net_use (
  day date not null default current_date,
  device text not null,
  kind text not null check (kind in ('web', 'ai')),
  n integer not null default 0,
  primary key (day, device, kind)
);
comment on table public.net_use is 'How many lookups and AI calls each phone''s apps made each day. No words, no answers.';
alter table public.net_use enable row level security;
-- No policies on purpose: the key that ships in the app can read and write nothing here.
revoke all on public.net_use from anon, authenticated;

create or replace function public.net_bump(p_device text, p_kind text)
returns integer
language sql
volatile
set search_path = ''
as $$
  insert into public.net_use as u (day, device, kind, n)
  values (current_date, p_device, p_kind, 1)
  on conflict (day, device, kind) do update set n = u.n + 1
  returning n;
$$;
revoke all on function public.net_bump(text, text) from public, anon, authenticated;

-- What the approved sources sent back, kept a short while so the same lookup is not fetched again and again.
-- Keyed by the lookup alone (a city, a food's name), never by who asked.
create table if not exists public.net_cache (
  key text primary key,
  at timestamptz not null default now(),
  body jsonb not null
);
comment on table public.net_cache is 'Answers from the approved public sources (weather, food, prices), kept a few minutes to a few days. Nothing that says who asked.';
create index if not exists net_cache_at_idx on public.net_cache (at);
alter table public.net_cache enable row level security;
revoke all on public.net_cache from anon, authenticated;

-- Limits per phone per day for the apps' lookups and AI calls. Change them here, no deploy needed.
insert into public.settings (key, value)
values ('net', '{"on": true, "web_per_device": 600, "ai_per_device": 60}'::jsonb)
on conflict (key) do nothing;

-- The apps' own AI calls cost money, so they count towards the daily spend, but not towards how many apps a code or a
-- phone may make in a day (mine and dev).
create or replace function public.ai_today_dev(p_code text, p_device text)
returns table (mine integer, spent numeric, dev integer)
language sql
stable
set search_path = ''
as $$
  select count(*) filter (where c.code = p_code and c.kind not like 'net\_%')::integer,
         coalesce(sum(c.cost_usd), 0),
         count(*) filter (where c.code = p_code and c.device = p_device and c.kind not like 'net\_%')::integer
  from public.ai_calls c
  where c.at >= date_trunc('day', now());
$$;
revoke all on function public.ai_today_dev(text, text) from public, anon, authenticated;
