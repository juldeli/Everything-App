-- A rush (2 January 2027). Every answer being written is held at the most it could cost, so on a day of $20 fifty people who came within a minute
-- filled it, and most of those who had begun were stopped half way (rehearsed on a copy: node scripts/abuse-check.mjs --rush=50,200).
-- Now whoever is new waits a minute, as the phone does by itself, while those before them finish. 50 in a minute: 49 got an app (27 before), and nobody
-- was stopped half way. It only ever says no more often, so the day's limit holds as before.
-- Way back: run the ai_begin of 20261223_3_testers_page.sql again.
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
  -- Somebody new begins only while there is also room for everybody who has begun and has no app yet, so that nobody is stopped half way.
  if is_new then
    select count(distinct (c.code, c.device)) into n from public.ai_calls c where c.at > now() - interval '12 minutes' and c.kind = 'app_ask' and c.device <> a_phone
      and exists (select 1 from public.ai_calls d where d.code = c.code and d.device = c.device and (d.at > now() - interval '4 minutes' or d.held_usd is not null)) -- and is still at it
      and not exists (select 1 from public.ai_calls d where d.code = c.code and d.device = c.device and d.at > c.at and d.kind = 'app_code' and d.held_usd is null);
    if n > 0 and spent + (n + 1) * 0.55 >= top then
      return '{"why": "busy", "of": "held"}';
    end if;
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
