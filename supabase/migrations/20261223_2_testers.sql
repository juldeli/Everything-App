-- No spend caps with TestFlight (23 December 2026). Julian: "just lift all the spend caps for testflight users. i dont want them to worry."
--
-- Three purses, where there was one:
--   'open'  a link marked `uncapped` (the TestFlight build's own; its code is never in this repo), and a phone marked `open` by hand (his own).
--           Held to no day, no phone, no address. Still held: one build at a time, the size of one build, the reading of every wish, and
--           stopping a phone by hand (settings "blocked").
--   'test'  our own tests (the lead's word, and the links that begin with "chk-"): settings.ai.tests_usd a day, 3 without it.
--   ''      everybody else: the App Store version and the web link, on settings.ai.daily_usd, every limit as it was.
-- No purse counts what another one spent. The month's share (ai_budget_share) still counts all of it, so the web link gets less, never more.
--
-- It is all in the database, so it holds for whichever functions are live. It only adds: one column, one table, three functions; five
-- functions and one view are written anew. To take it back: run 20261222_9_limits.sql and 20261213_budget.sql again, and
-- ai_today_dev (20261211_app_store.sql), net_bump (20261211_net.sql) and day_count (20261223_1_day_use.sql).

alter table public.link_codes add column if not exists uncapped boolean not null default false;
comment on column public.link_codes.uncapped is 'No spend caps: only the TestFlight build''s link. Never the App Store''s or the web''s.';

create table if not exists public.testers (
  device text primary key,
  no integer generated always as identity, -- "Tester 7"
  code text not null default '',
  name text not null default '',
  open boolean not null default false,     -- uncapped by hand, whatever its link
  first timestamptz not null default now(),
  last timestamptz not null default now()
);
comment on table public.testers is 'Phones with the TestFlight build: a number, the name they gave, when they were last here. Never what they typed or saved.';
alter table public.testers enable row level security; -- no policy: only the server's own key reads it
revoke all on public.testers from public, anon, authenticated;

create or replace function public.ai_pool(p_code text, p_device text)
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when coalesce(p_code, '') in ('', 'lead') or p_code like 'chk-%' then 'test'
    when exists (select 1 from public.link_codes l where l.code = p_code and l.uncapped) then 'open'
    when coalesce(p_device, '') <> '' and exists (select 1 from public.testers t where t.device = p_device and t.open) then 'open'
    else '' end;
$$;

-- What to add to everybody's limit to get the tests' own.
create or replace function public.ai_tests_shift()
returns numeric
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select coalesce((s.value ->> 'tests_usd')::numeric, 3) - coalesce((s.value ->> 'daily_usd')::numeric, 2) from public.settings s where s.key = 'ai'), 0);
$$;

-- What the gates ask first. `spent` is what this caller's own purse has spent, said so that it can be held against everybody's limit.
create or replace function public.ai_today_dev(p_code text, p_device text)
returns table (mine integer, spent numeric, dev integer)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  pool constant text := public.ai_pool(p_code, p_device);
  codes constant text[] := array(select l.code from public.link_codes l where l.uncapped); -- read once, not for every line of the day
  phones constant text[] := array(select t.device from public.testers t where t.open);
begin
  if pool = 'open' then
    if p_device ~ '^[A-Za-z0-9_-]{4,40}$' then
      insert into public.testers as t (device, code) values (p_device, p_code)
      on conflict (device) do update set last = now(), code = excluded.code where t.last < now() - interval '1 minute' or t.code <> excluded.code;
    end if;
    return query select 0, -1000000::numeric, 0;
    return;
  end if;
  return query
    select count(*) filter (where c.code = p_code and c.kind not like 'net\_%')::integer,
           coalesce(sum(c.cost_usd) filter (where case when c.code in ('', 'lead') or c.code like 'chk-%' then 'test' when c.code = any (codes) or c.device = any (phones) then 'open' else '' end = pool), 0) - case when pool = 'test' then public.ai_tests_shift() else 0 end,
           count(*) filter (where c.code = p_code and c.device = p_device and c.kind not like 'net\_%')::integer
    from public.ai_calls c
    where c.at >= date_trunc('day', now());
end;
$$;

-- What is asked inside apps: counted, and never too many.
create or replace function public.net_bump(p_device text, p_kind text)
returns integer
language sql
set search_path = ''
as $$
  with b as (
    insert into public.net_use as u (day, device, kind, n)
    values (current_date, p_device, p_kind, 1)
    on conflict (day, device, kind) do update set n = u.n + 1
    returning n
  )
  select case when exists (select 1 from public.testers t left join public.link_codes l on l.code = t.code where t.device = p_device and (t.open or l.uncapped)) then 0 else b.n end from b;
$$;

create or replace function public.day_count(p_what text, p_who text, p_add integer, p_room integer, p_most integer)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  today constant date := current_date;
begin
  -- The questions of one address through the uncapped link, and that link's own number.
  if exists (select 1 from public.link_codes l where l.uncapped and (p_what = 'ask:' || l.code or (p_what = 'link' and p_who = l.code))) then
    return true;
  end if;
  insert into public.day_use as u (day, what, who, n) values (today, p_what, p_who, 0) on conflict (day, what, who) do nothing;
  update public.day_use u set n = greatest(0, u.n + p_add)
  where u.day = today and u.what = p_what and u.who = p_who and (p_add < 0 or u.n + greatest(p_room, p_add) <= p_most);
  return found;
end;
$$;

-- The three below are those of 20261222_9_limits.sql, with the purses in them.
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
  if exists (select 1 from public.testers t where t.device = p_device and t.open) then
    return 'open'; -- held to no share of an address either (share in limits.ts)
  end if;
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

create or replace function public.ai_begin(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
set lock_timeout = '6s' -- a queue that long is an answer ("server"), not a wait
as $$
declare
  pool constant text := public.ai_pool(coalesce(p ->> 'code', ''), coalesce(p ->> 'device', '')); -- whose money this is: 'open', 'test' or ''
  codes constant text[] := array(select l.code from public.link_codes l where l.uncapped); -- read once, not for every line of the day
  phones constant text[] := array(select t.device from public.testers t where t.open);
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
  -- With TestFlight: no count and no sum, whatever the day, the phone or the address has had. How many steps begin in a minute still holds.
  if pool = 'open' then
    p := p - array['day_code', 'day_phone', 'phone', 'who', 'address', 'paid', 'small'];
  end if;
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
  from public.ai_calls c where c.at >= today and case when c.code in ('', 'lead') or c.code like 'chk-%' then 'test' when c.code = any (codes) or c.device = any (phones) then 'open' else '' end = pool;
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
  if pool = 'open' then
    top := 'infinity';
  elsif pool = 'test' then -- our own tests have an allowance of their own, and what is kept back to finish an app is kept back of that
    top := top + public.ai_tests_shift();
  end if;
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

create or replace function public.ai_small(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  pool constant text := public.ai_pool(coalesce(p ->> 'code', ''), coalesce(p ->> 'device', ''));
  a_code constant text := coalesce(p ->> 'code', '');
  a_phone constant text := coalesce(p ->> 'device', '');
  per constant integer := coalesce((p ->> 'address')::integer, 0);
  a_plan constant text := public.ai_plan_of(coalesce(p ->> 'device', ''));
begin
  if pool = 'open' then
    return '{}';
  end if;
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

-- The messages at 80% and at the end of a day are about everybody's purse.
create or replace view public.ai_budget_now as
select (s.value ->> 'daily_usd')::numeric as cap_usd,
  coalesce(sum(c.cost_usd), 0)::numeric(10,2) as spent_usd,
  round(100 * coalesce(sum(c.cost_usd), 0) / nullif((s.value ->> 'daily_usd')::numeric, 0)) as pct
from public.settings s
left join public.ai_calls c on c.at >= date_trunc('day', now())
  and c.code not in ('', 'lead') and c.code not like 'chk-%'
  and not exists (select 1 from public.link_codes l where l.code = c.code and l.uncapped)
  and not exists (select 1 from public.testers t where t.device = c.device and t.open)
where s.key = 'ai'
group by s.value;

revoke all on function public.ai_pool(text, text) from public, anon, authenticated;
revoke all on function public.ai_tests_shift() from public, anon, authenticated;
revoke all on function public.ai_today_dev(text, text) from public, anon, authenticated;
revoke all on function public.net_bump(text, text) from public, anon, authenticated;
revoke all on function public.day_count(text, text, integer, integer, integer) from public, anon, authenticated;
revoke all on function public.ai_plan_of(text) from public, anon, authenticated;
revoke all on function public.ai_begin(jsonb) from public, anon, authenticated;
revoke all on function public.ai_small(jsonb) from public, anon, authenticated;
grant execute on function public.ai_pool(text, text) to service_role;
grant execute on function public.ai_tests_shift() to service_role;
grant execute on function public.ai_today_dev(text, text) to service_role;
grant execute on function public.net_bump(text, text) to service_role;
grant execute on function public.day_count(text, text, integer, integer, integer) to service_role;
grant execute on function public.ai_plan_of(text) to service_role;
grant execute on function public.ai_begin(jsonb) to service_role;
grant execute on function public.ai_small(jsonb) to service_role;
