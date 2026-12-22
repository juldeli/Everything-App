-- Limits, so that nobody can run up the AI bill (22 December 2026, orders D). supabase/functions/_shared/limits.ts says what each one is
-- and how to switch it on; this is what they need from the database. Run it before the functions or after them, and before any of
-- their settings: until a setting asks, nothing here is called but the nightly job, and nothing anybody sees is different.
--
-- Made to be run as often as anyone likes, after 20261222_8_free.sql (which makes the table of who has a plan; without it nobody has
-- one). It only adds: two columns, three small tables, their functions, one job. Nothing in it takes anything away, so it need not wait
-- for anybody's yes.

-- 1. The most a call to the AI can cost, while it is being written. It stands beside cost_usd and not in it, so everything that adds up
-- the day's money (ai_budget_now, the message at 80%, the gates) goes on counting only what was really spent. Empty once the real cost is
-- known.
alter table public.ai_calls add column if not exists held_usd numeric(12, 6);
create index if not exists ai_calls_held_idx on public.ai_calls (at) where held_usd is not null;

-- 2. New apps begun from one internet address in a day, by phones that have not paid. `who` is not the address: it is a code our functions
-- make from it with the salt below and a key of their own (codeOf in limits.ts), and an address never gets as far as the database. No
-- phone's name stands beside it. "unlogged": not copied anywhere, and empty after a crash.
create unlogged table if not exists public.ai_address (
  day date not null default current_date,
  who text not null check (who ~ '^[0-9a-f]{32}$'),
  n integer not null default 0,      -- new apps
  small integer not null default 0,  -- the small questions that come before one: suggestions, and the reading of a wish
  primary key (day, who)
);
comment on table public.ai_address is 'How many new apps were begun today under each code made from an internet address. The salt goes every night, so no code can be turned back or joined to another day''s.';
alter table public.ai_address enable row level security; -- no policy: only the server's own key reads it
revoke all on public.ai_address from public, anon, authenticated;

-- The day's salt: one row, written over by the first of the new day, and by the job below when nobody comes. Yesterday's is then gone.
create unlogged table if not exists public.ai_salt (
  one boolean primary key default true check (one),
  day date not null,
  salt text not null
);
comment on table public.ai_salt is 'Today''s salt for the codes in ai_address. Written over every night.';
alter table public.ai_salt enable row level security;
revoke all on public.ai_salt from public, anon, authenticated;

create or replace function public.ai_salt_today()
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  insert into public.ai_salt as s (one, day, salt)
  values (true, current_date, replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''))
  on conflict (one) do update set day = excluded.day, salt = excluded.salt where s.day <> excluded.day;
  return (select s.salt from public.ai_salt s);
end;
$$;

-- 3. Whether this phone has a plan: '' when not, 'trial' in its free days, 'paid'. Only the table that the shop's own answers fill
-- counts (_shared/free.ts), never what a phone says. The name the shop knows somebody by is handed over by the phone, so one that has
-- paid could lend it to a thousand made-up phones: with more than five on it, none of them has a plan here.
do $do$
begin
  if to_regclass('public.plans') is not null then
    alter table public.plans add column if not exists trial boolean not null default false;
  end if;
end
$do$;
create or replace function public.ai_plan_of(p_device text)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r jsonb;
  n integer;
begin
  if coalesce(p_device, '') = '' or to_regclass('public.plans') is null then
    return '';
  end if;
  execute 'select to_jsonb(t) from public.plans t where t.device = $1 and t.until > now()' into r using p_device;
  if r is null then
    return '';
  end if;
  execute 'select count(*) from public.plans t where t.who = $1 and t.until > now()' into n using r ->> 'who';
  return case when n > 5 then '' when r ->> 'trial' = 'true' then 'trial' else 'paid' end;
end;
$$;

-- 4. Whether this phone has cost what it may (phone_usd). `room`: what has to be left for what it is beginning; under nothing for what
-- only finishes something. Not counted: what went wrong on our side, and what it asks inside its apps (that has a count of its own).
create or replace function public.ai_over(p_code text, p_device text, p_plan text, p_tops jsonb, p_room numeric)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select sum(c.cost_usd + coalesce(c.held_usd, 0))
    from public.ai_calls c
    where c.code = p_code and c.device = p_device
      and c.kind not in ('net_ai', 'net_food')
      and (c.err is null or c.err !~ '^(died|broken|out_of_time|network|claude_)')
      and (p_plan <> 'paid' or c.at > now() - interval '30 days')
  ), 0) + p_room >= (p_tops ->> case p_plan when '' then 'free' else p_plan end)::numeric;
$$;

-- 5. One more small question from this address today. True when that is more than twenty for each new app it may begin.
create or replace function public.ai_asked(p_who text, p_apps integer)
returns boolean
language sql
volatile
security definer
set search_path = ''
as $$
  insert into public.ai_address as a (day, who, small) values (date_trunc('day', now())::date, p_who, 1)
  on conflict (day, who) do update set small = a.small + 1
  returning a.small > p_apps * 20;
$$;

-- How many of one sort have begun in this minute, all phones together: one row for each sort, written over every minute. Nothing says who.
create unlogged table if not exists public.ai_minute (
  what text primary key,
  minute timestamptz not null,
  n integer not null
);
comment on table public.ai_minute is 'How many small questions began in this minute, all phones together. One row, written over every minute.';
alter table public.ai_minute enable row level security;
revoke all on public.ai_minute from public, anon, authenticated;
-- True while one more may begin.
create or replace function public.ai_pace(p_what text, p_most integer)
returns boolean
language sql
volatile
security definer
set search_path = ''
as $$
  insert into public.ai_minute as m (what, minute, n) values (left(p_what, 80), date_trunc('minute', now()), 1)
  on conflict (what) do update set n = case when m.minute = excluded.minute then m.n + 1 else 1 end, minute = excluded.minute
  returning m.n <= p_most;
$$;

-- 6. May this step begin? Asked twice by turnOf in limits.ts: with "look" before anything is paid for, and again without it straight
-- before the AI is asked, when it is counted and written down in ai_calls, with the most it can cost. The second time one caller at a
-- time gets through, so however many begin together, each finds the ones before it. Gives {"id": 12}, or {"why": "...", "of": "..."}.
create or replace function public.ai_begin(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
set lock_timeout = '6s' -- a queue that long is an answer ("server"), not a wait
as $$
declare
  a_code constant text := coalesce(p ->> 'code', '');
  a_phone constant text := coalesce(p ->> 'device', '');
  look constant boolean := coalesce((p ->> 'look')::boolean, false);
  is_new constant boolean := coalesce((p ->> 'new')::boolean, false);
  is_last constant boolean := coalesce((p ->> 'last')::boolean, false); -- it only finishes, or puts right, what is there
  an_app constant numeric := coalesce((p ->> 'app')::numeric, 0);
  today constant timestamptz := date_trunc('day', now());
  -- A worker lives 400 seconds. What is still being written after that was cut off with it, and nobody knows what it cost: the most it
  -- could have, then.
  gone constant timestamptz := now() - interval '410 seconds';
  a_plan text := '';
  counts boolean := false; -- towards what its address may begin today
  spent numeric;
  held numeric;
  top numeric; -- up to where the day goes for this phone
  of_code integer;
  of_phone integer;
  n integer;
  new_id bigint;
begin
  if not look then
    perform pg_advisory_xact_lock(20261222, 9);
    update public.ai_calls c set cost_usd = c.held_usd, held_usd = null, err = 'died' where c.held_usd is not null and c.at < gone;
  end if;

  if p ? 'gap' and a_phone <> '' then
    select count(*) into n from public.ai_calls c
    where c.code = a_code and c.device = a_phone and c.at > now() - interval '1 minute' and c.kind like 'app\_%';
    if n >= (p ->> 'gap')::integer then
      return '{"why": "busy", "of": "gap"}';
    end if;
  end if;

  -- The day's counts once more: the gate read them before any of the calls that came with this one was written down.
  select coalesce(sum(c.cost_usd + case when c.at < gone then coalesce(c.held_usd, 0) else 0 end), 0),
         coalesce(sum(c.held_usd) filter (where c.at >= gone), 0),
         count(*) filter (where c.code = a_code and c.kind not like 'net\_%'),
         count(*) filter (where c.code = a_code and c.device = a_phone and c.kind not like 'net\_%')
  into spent, held, of_code, of_phone
  from public.ai_calls c where c.at >= today;
  if of_code >= (p ->> 'day_code')::integer then
    return '{"why": "code_limit"}';
  end if;
  if of_phone >= (p ->> 'day_phone')::integer then
    return '{"why": "device_limit"}';
  end if;

  if p ?| array['phone', 'who', 'paid'] then
    a_plan := public.ai_plan_of(a_phone);
  end if;

  -- What one phone may cost. A new app needs room for a whole one, so that it can be finished; the rest may go on up to the limit; and
  -- putting right what somebody has already may go one app past it.
  if p ? 'phone' and a_phone <> '' and public.ai_over(a_code, a_phone, a_plan, p -> 'phone', case when is_new then an_app when is_last then -an_app else 0 end) then
    return jsonb_build_object('why', case when a_plan = '' and p ->> 'plans' = 'true' then 'plan' else 'device_limit' end, 'of', 'phone');
  end if;

  -- One address: only a new app, or the first step of a name nobody has seen, and only without a plan. Never what has begun, never a
  -- change to an app that is there.
  if p ? 'who' and a_plan = '' then
    counts := is_new or not exists (select 1 from public.ai_calls c where c.code = a_code and c.device = a_phone and c.kind like 'app\_%');
    if counts then
      select a.n into n from public.ai_address a where a.day = today::date and a.who = p ->> 'who';
      if n >= (p ->> 'address')::integer then
        return '{"why": "budget", "of": "address"}';
      end if;
    end if;
    -- A wish is read before it is an app, and one that is turned down never is: so each is counted as a small question first.
    if look and is_new and public.ai_asked(p ->> 'who', (p ->> 'address')::integer) then
      return '{"why": "budget", "of": "address"}';
    end if;
  end if;

  -- The day's money: what is spent, and what is being written at the most it can cost. What this one will cost is not in it, or no app would
  -- fit into a day of fifty cents. So a day ends one call past `upto` at the most, and that lies a dollar short of the day's limit.
  top := case when a_plan <> '' and p ? 'paid' then (p ->> 'paid')::numeric else (p ->> 'upto')::numeric end;
  if spent >= top then
    return '{"why": "budget"}';
  end if;
  if spent + held >= top then
    return '{"why": "busy", "of": "held"}'; -- there is room again when the ones being written have ended, for less
  end if;

  if look then
    -- Its words are about to be read, a small question like the others.
    if p ? 'small' then
      if not public.ai_pace('small', (p ->> 'small')::integer) then
        return '{"why": "busy", "of": "small"}';
      end if;
    end if;
    return '{}';
  end if;
  if counts then
    insert into public.ai_address as a (day, who, n) values (today::date, p ->> 'who', 1)
    on conflict (day, who) do update set n = a.n + 1;
  end if;
  insert into public.ai_calls (code, device, kind, model, ok, err, held_usd)
  values (a_code, a_phone, coalesce(p ->> 'kind', ''), coalesce(p ->> 'model', ''), false, 'writing', coalesce((p ->> 'usd')::numeric, 0))
  returning id into new_id;
  return jsonb_build_object('id', new_id);
end;
$$;

-- 7. The small questions (small in limits.ts): a name that has never had anything made has nothing to be read, and what comes before an app
-- is counted for the address, twenty for each app it may begin.
create or replace function public.ai_small(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  a_code constant text := coalesce(p ->> 'code', '');
  a_phone constant text := coalesce(p ->> 'device', '');
  per constant integer := coalesce((p ->> 'address')::integer, 0);
  a_plan constant text := public.ai_plan_of(coalesce(p ->> 'device', ''));
begin
  if (p ->> 'read')::boolean then
    if per > 0 and a_plan = '' and not exists (select 1 from public.ai_calls c where c.code = a_code and c.device = a_phone and c.kind like 'app\_%') then
      return '{"why": "budget", "of": "stranger"}';
    end if;
    if p ? 'phone' and public.ai_over(a_code, a_phone, a_plan, p -> 'phone', -coalesce((p ->> 'app')::numeric, 0)) then
      return '{"why": "device_limit", "of": "phone"}';
    end if;
  elsif per > 0 and a_plan = '' and coalesce(p ->> 'who', '') <> '' and public.ai_asked(p ->> 'who', per) then
    return '{"why": "budget", "of": "address"}';
  end if;
  if p ? 'small' then
    if not public.ai_pace('small', (p ->> 'small')::integer) then
      return '{"why": "busy", "of": "small"}';
    end if;
  end if;
  return '{}';
end;
$$;

-- Nobody outside may call any of them: not the key that ships in the app, not a signed-in user. Only our own functions.
revoke all on function public.ai_salt_today() from public, anon, authenticated;
revoke all on function public.ai_plan_of(text) from public, anon, authenticated;
revoke all on function public.ai_over(text, text, text, jsonb, numeric) from public, anon, authenticated;
revoke all on function public.ai_asked(text, integer) from public, anon, authenticated;
revoke all on function public.ai_pace(text, integer) from public, anon, authenticated;
revoke all on function public.ai_begin(jsonb) from public, anon, authenticated;
revoke all on function public.ai_small(jsonb) from public, anon, authenticated;
grant execute on function public.ai_salt_today() to service_role;
grant execute on function public.ai_plan_of(text) to service_role;
grant execute on function public.ai_over(text, text, text, jsonb, numeric) to service_role;
grant execute on function public.ai_asked(text, integer) to service_role;
grant execute on function public.ai_pace(text, integer) to service_role;
grant execute on function public.ai_begin(jsonb) to service_role;
grant execute on function public.ai_small(jsonb) to service_role;

-- The old salt goes at midnight (UTC, as the day of every other limit), whether anybody comes or not. To stop it, which would leave the
-- last day's there: select cron.unschedule('ai-salt');
select cron.schedule('ai-salt', '0 0 * * *', 'select public.ai_salt_today()');

-- To see them at work (never who):
--   how many are being written now, and what they may still cost:   select count(*), sum(held_usd) from public.ai_calls where held_usd is not null;
--   the busiest addresses today:                                    select n, small from public.ai_address where day = current_date order by n desc limit 5;
--   cut off with their worker, this week:                           select date(at), count(*), sum(cost_usd) from public.ai_calls where err = 'died' and at > now() - interval '7 days' group by 1;
