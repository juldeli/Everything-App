-- Who may use the AI builder, a log of every AI call (for limits, and to see what people ask for),
-- and a few settings the server reads. Only the server function can touch these tables.

create table public.link_codes (
  code text primary key check (code ~ '^[A-Za-z0-9_-]{3,24}$'),
  note text not null default '',
  owner boolean not null default false,
  ai boolean not null default true,
  daily_calls integer not null default 80 check (daily_calls between 0 and 2000),
  created_at timestamptz not null default now()
);
comment on table public.link_codes is 'One row per tester link (?i=CODE). Read only by the server function.';

create table public.ai_calls (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  code text not null,
  device text not null default '',
  kind text not null,
  wish text,
  model text not null default '',
  tokens_in integer not null default 0,
  tokens_out integer not null default 0,
  cost_usd numeric(12, 6) not null default 0,
  ok boolean not null default true,
  ms integer not null default 0,
  err text
);
comment on table public.ai_calls is 'One row per call to Claude. Used for daily limits and the spend cap.';
create index ai_calls_at_idx on public.ai_calls (at desc);
create index ai_calls_code_at_idx on public.ai_calls (code, at desc);

create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);
insert into public.settings (key, value)
values ('ai', '{"on": true, "daily_usd": 2, "model": "claude-haiku-5-5"}'::jsonb);

alter table public.link_codes enable row level security;
alter table public.ai_calls enable row level security;
alter table public.settings enable row level security;
-- No policies on purpose: the key that ships in the app can read and write nothing here.
revoke all on public.link_codes, public.ai_calls, public.settings from anon, authenticated;

-- Today's use, for the limits: calls by this code, and money spent by everyone.
create or replace function public.ai_today(p_code text)
returns table (mine integer, spent numeric)
language sql
stable
set search_path = ''
as $$
  select count(*) filter (where c.code = p_code)::integer, coalesce(sum(c.cost_usd), 0)
  from public.ai_calls c
  where c.at >= date_trunc('day', now());
$$;
revoke all on function public.ai_today(text) from public, anon, authenticated;
