-- What the live database has that no file here made (22 December 2026). Read from the live database that day and written
-- down so that a database built from these files works the same: the one-build-at-a-time lock (functions/make), the day's AI
-- money as a view, two columns functions/ai writes, and the table of test apps (functions/app-spike, functions/sim).
--
-- Made to be run on the live database too, as often as anyone likes: each thing is made only where it is missing, and the
-- function's text is the live one. The one kind of line that can change anything there is "revoke": like every other table
-- here, these are closed to the key that ships in the app. Our own functions use the server's key and are not touched by it.
--
-- Not known from what was read, so not claimed here: which columns must have a value, and spike_apps' key (its id is made
-- the key below, as the code looks rows up by it).

-- One long build at a time per phone (orders D5, 21 December). A lock left behind runs out after 400 seconds.
create table if not exists public.ai_inflight (
  device text primary key,
  kind text,
  started timestamptz default now()
);
alter table public.ai_inflight enable row level security;
revoke all on public.ai_inflight from anon, authenticated;

create or replace function public.ai_claim(p_device text, p_kind text)
returns boolean
language sql
as $function$
  insert into ai_inflight as f (device, kind, started) values (p_device, p_kind, now())
  on conflict (device) do update set kind = excluded.kind, started = now() where f.started < now() - interval '400 seconds'
  returning true $function$;
revoke all on function public.ai_claim(text, text) from public, anon, authenticated;
grant execute on function public.ai_claim(text, text) to service_role;

-- What came back for a typed wish (a log, a built-in tool, a decline with no reason), and what kind of thing it needed that
-- the app does not have: functions/ai writes both.
alter table public.ai_calls add column if not exists result text, add column if not exists gap text;

-- Test apps, each opened by its long random id (public/try.html, the look links).
create table if not exists public.spike_apps (
  id uuid primary key default gen_random_uuid(),
  at timestamptz default now(),
  batch text,
  model text,
  wish text,
  html text,
  ms integer,
  tin integer,
  tout integer,
  stop text,
  err text
);
alter table public.spike_apps enable row level security;
revoke all on public.spike_apps from anon, authenticated;

-- Today's AI money: the cap, what is spent, and that as a share of the cap.
do $do$
begin
  if to_regclass('public.ai_budget_now') is null then
    execute $view$
      create view public.ai_budget_now as
      select (s.value ->> 'daily_usd'::text)::numeric as cap_usd,
        coalesce(sum(c.cost_usd), 0::numeric)::numeric(10,2) as spent_usd,
        round(100::numeric * coalesce(sum(c.cost_usd), 0::numeric) / nullif((s.value ->> 'daily_usd'::text)::numeric, 0::numeric)) as pct
      from public.settings s left join public.ai_calls c on c.at >= date_trunc('day'::text, now())
      where s.key = 'ai'::text group by s.value
    $view$;
  end if;
end
$do$;
-- A view shows its owner's rows whatever the locks on the tables under it, so this one is closed by hand.
revoke all on public.ai_budget_now from anon, authenticated;
