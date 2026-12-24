-- Julian's page for the testers, what he can do from it, and what his phone is told (23 December 2026, claude/TestFlight caps order 23 Dec.md, parts
-- 2 to 5). After 20261223_2_testers.sql. It only adds: columns, one small table, functions. A tester's phone is never named outside the
-- database: the page knows a tester by the number, and a message to Julian's phone says only that number.

alter table public.testers add column if not exists paused boolean not null default false; -- no new apps; what they have goes on opening and changing
alter table public.testers add column if not exists say text;                              -- Julian's words, shown once inside that tester's app
alter table public.testers add column if not exists say_id integer not null default 0;
alter table public.testers add column if not exists said timestamptz;
alter table public.testers add column if not exists seen_id integer not null default 0;
alter table public.testers add column if not exists asked boolean not null default false;  -- "What should we call you?" has been answered, or left empty

-- Each thing his phone is told, once: which day (or which credit) it was about.
create table if not exists public.testers_told (
  what text primary key,
  at timestamptz not null default now()
);
alter table public.testers_told enable row level security;
revoke all on public.testers_told from public, anon, authenticated;

-- The day, the week and the month turn over at midnight where he is.
create or replace function public.tester_day() returns timestamptz language sql stable set search_path = '' as $$
  select date_trunc('day', now() at time zone 'Europe/London') at time zone 'Europe/London' $$;

-- What is left of the AI credit: what the Claude Console said when he last typed it in, less all that was spent since. Null until he has.
create or replace function public.ai_credit_left() returns numeric language sql stable security definer set search_path = '' as $$
  select round((s.value ->> 'usd')::numeric - coalesce((select sum(c.cost_usd) from public.ai_calls c where c.at > (s.value ->> 'at')::timestamptz), 0), 2)
  from public.settings s where s.key = 'credit' and s.value ->> 'usd' ~ '^\d+(\.\d+)?$' $$;

-- The whole page in one go. The sums are over every call there is, so they are what ai_calls says to the cent.
create or replace function public.testers_page() returns jsonb language sql stable security definer set search_path = '' as $$
  with t0 as (select public.tester_day() as d, date_trunc('week', now() at time zone 'Europe/London') at time zone 'Europe/London' as w, date_trunc('month', now() at time zone 'Europe/London') at time zone 'Europe/London' as m),
  mine as (
    select t.device, c.at, c.kind, c.ok, c.err, c.cost_usd,
      max(c.at) filter (where c.kind in ('app_code', 'app_plan', 'app_whole', 'app_build') and c.ok) over (partition by t.device order by c.at, c.id rows between unbounded preceding and 1 preceding) as made
    from public.testers t join public.ai_calls c on c.device = t.device
  ),
  people as (
    select t.no, t.name, t.paused, t.last, t.say, t.said, t.say_id > 0 and t.seen_id >= t.say_id as seen,
      count(*) filter (where m.ok and m.kind in ('app_code', 'app_plan', 'app_whole', 'app_build')) as apps,
      -- An edit in the ten minutes after an app was written may be our own look check's. A change somebody asked for is counted by its first step.
      count(*) filter (where m.ok and m.kind in ('app_edit', 'app_change', 'app_replan') and (m.made is null or m.at > m.made + interval '3 minutes')) as changes,
      coalesce(sum(m.cost_usd) filter (where m.at >= (select d from t0)), 0) as today,
      coalesce(sum(m.cost_usd), 0) as total
    from public.testers t left join mine m on m.device = t.device
    group by t.device
  )
  select jsonb_build_object(
    'today', (select coalesce(sum(c.cost_usd), 0) from public.ai_calls c, t0 where c.at >= t0.d),
    'week', (select coalesce(sum(c.cost_usd), 0) from public.ai_calls c, t0 where c.at >= t0.w),
    'month', (select coalesce(sum(c.cost_usd), 0) from public.ai_calls c, t0 where c.at >= t0.m),
    'tests', (select coalesce(sum(c.cost_usd), 0) from public.ai_calls c, t0 where c.at >= t0.d and (c.code in ('', 'lead') or c.code like 'chk-%')),
    'credit', public.ai_credit_left(),
    'credit_at', (select s.value ->> 'at' from public.settings s where s.key = 'credit'),
    'push', coalesce((select s.value ->> 'on' = 'true' and coalesce(s.value ->> 'topic', '') <> '' from public.settings s where s.key = 'push'), false),
    'people', coalesce((select jsonb_agg(to_jsonb(p) order by p.total desc, p.no) from people p), '[]'::jsonb)) $$;

-- What a tester's phone says and hears at each start: its name if they gave one, which message it has shown. Nothing for any other phone.
create or replace function public.tester_hello(p_code text, p_device text, p_name text default null, p_seen integer default 0) returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare r public.testers;
begin
  if coalesce(p_device, '') !~ '^[A-Za-z0-9_-]{6,40}$' or public.ai_pool(p_code, p_device) <> 'open' then return null; end if;
  if not exists (select 1 from public.testers t where t.device = p_device) then -- looked first: a number is used up even by a row that is not written
    insert into public.testers (device, code) values (p_device, p_code) on conflict (device) do nothing;
  end if;
  update public.testers t set last = now(), code = p_code,
    name = case when p_name is null then t.name else left(btrim(regexp_replace(p_name, '[[:cntrl:]<>]', ' ', 'g')), 30) end,
    asked = t.asked or p_name is not null,
    seen_id = greatest(t.seen_id, least(coalesce(p_seen, 0), t.say_id))
  where t.device = p_device returning * into r;
  return jsonb_build_object('ask', not r.asked and r.name = '', 'paused', r.paused) || case when r.say_id > r.seen_id then jsonb_build_object('say', r.say, 'id', r.say_id) else '{}'::jsonb end;
end; $$;

-- His two buttons, and the credit he reads in the Console.
create or replace function public.tester_do(p_no integer, p_what text, p_words text default '') returns boolean
language plpgsql volatile security definer set search_path = '' as $$
begin
  if p_what = 'say' and btrim(coalesce(p_words, '')) <> '' then
    update public.testers t set say = left(btrim(p_words), 600), say_id = t.say_id + 1, said = now() where t.no = p_no;
  elsif p_what in ('pause', 'go') then
    update public.testers t set paused = p_what = 'pause' where t.no = p_no;
  elsif p_what = 'credit' and p_words ~ '^\d{1,5}(\.\d{1,2})?$' then
    insert into public.settings (key, value) values ('credit', jsonb_build_object('usd', p_words, 'at', now()))
    on conflict (key) do update set value = excluded.value, updated_at = now();
  else return false; end if;
  return found;
end; $$;

-- A paused tester begins nothing new. ai_begin asks this before anything is paid for.
create or replace function public.tester_paused(p_device text) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.testers t where t.device = p_device and t.paused) $$;

-- Told once, and written down only when it could be sent. Says whether it was.
create or replace function public.tell_once(p_what text, p_title text, p_message text, p_priority integer default 4) returns text
language plpgsql volatile security definer set search_path = '' as $$
declare said text;
begin
  insert into public.testers_told (what) values (p_what) on conflict do nothing;
  if not found then return 'told'; end if;
  said := public.push_send('tester', p_title, p_message, p_priority);
  if said is distinct from 'sent' then
    -- not told after all: it is tried again at the next look (the mark is turned back into one nobody asks for)
    update public.testers_told set what = 'missed ' || p_what || ' ' || clock_timestamp() where what = p_what;
  end if;
  return said;
end; $$;

create or replace function public.push_testers() returns void language plpgsql volatile security definer set search_path = '' as $$
declare
  p record; day text := to_char(now() at time zone 'Europe/London', 'YYYY-MM-DD'); spent numeric := 0; tens integer; left_ numeric; since text;
begin
  if (select s.value ->> 'on' from public.settings s where s.key = 'push') is distinct from 'true' then return; end if;
  for p in select t.no, sum(c.cost_usd) usd from public.testers t join public.ai_calls c on c.device = t.device and c.at >= public.tester_day() group by t.no loop
    spent := spent + p.usd;
    if p.usd > 3 then perform public.tell_once('one ' || p.no || ' ' || day, 'Tester ' || p.no || ' has passed $3 today', 'Spent so far today: $' || to_char(p.usd, 'FM9990.00') || '. Your page shows who it is.'); end if;
  end loop;
  tens := floor(spent / 10);
  -- Only the highest: from $9 to $31 in five minutes is one message, and the ones under it are never sent late.
  if tens >= 1 and not exists (select 1 from public.testers_told d where d.what like 'all % ' || day and split_part(d.what, ' ', 2)::integer >= tens) then
    perform public.tell_once('all ' || tens || ' ' || day, 'Testers have passed $' || tens * 10 || ' today', 'All testers together: $' || to_char(spent, 'FM9990.00') || ' so far today.');
  end if;
  left_ := public.ai_credit_left();
  since := (select s.value ->> 'at' from public.settings s where s.key = 'credit');
  if left_ < 10 then
    insert into public.testers_told (what) values ('credit 20 ' || since) on conflict do nothing; -- never "under 20" after "under 10"
    perform public.tell_once('credit 10 ' || since, 'AI credit is under $10', 'About $' || to_char(left_, 'FM9990.00') || ' is left. When it runs out, nobody can make an app.', 5);
  elsif left_ < 20 then
    perform public.tell_once('credit 20 ' || since, 'AI credit is under $20', 'About $' || to_char(left_, 'FM9990.00') || ' is left.');
  end if;
end; $$;

-- The credit really is gone: Claude itself said so (err 'credit' in ai_calls). At once, and once an hour at most while it lasts.
create or replace function public.push_on_credit() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin
    perform public.tell_once('gone ' || to_char(now(), 'YYYY-MM-DD HH24'), 'AI credit has run out', 'Claude is turning every app away. Add credit in the Claude Console.', 5);
  exception when others then raise warning 'push_on_credit: %', sqlerrm; end;
  return null;
end; $$;
create or replace trigger ai_credit_gone after insert or update of err on public.ai_calls for each row when (new.err = 'credit') execute function public.push_on_credit();

select cron.schedule('push-testers', '*/5 * * * *', 'select public.push_testers()');

do $do$ declare f text; begin
  foreach f in array array['tester_day()', 'ai_credit_left()', 'testers_page()', 'tester_hello(text, text, text, integer)', 'tester_do(integer, text, text)', 'tester_paused(text)', 'tell_once(text, text, text, integer)', 'push_testers()', 'push_on_credit()'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $do$;

-- As in 20261223_2_testers.sql, with the pause in it.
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
  if (p ->> 'new')::boolean and public.tester_paused(a_phone) then
    return '{"why": "off", "of": "tester"}'; -- Julian has paused new apps for this one; changes go on
  end if;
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
revoke all on function public.ai_begin(jsonb) from public, anon, authenticated;
grant execute on function public.ai_begin(jsonb) to service_role;

-- The same as in that file, but no number is used up by a phone that has one.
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
      update public.testers t set last = now(), code = p_code where t.device = p_device;
      if not found then
        insert into public.testers (device, code) values (p_device, p_code) on conflict (device) do nothing;
      end if;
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
revoke all on function public.ai_today_dev(text, text) from public, anon, authenticated;
grant execute on function public.ai_today_dev(text, text) to service_role;
