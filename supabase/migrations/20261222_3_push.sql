-- Telling Julian (22 December 2026, the Apple approval order: the app says every report is read, and nobody was told when one
-- came). A message on his phone through ntfy.sh, which is free and needs no account: he follows one long random topic name in
-- the ntfy app. Anyone who knows that name can read what is sent to it, so it is long, it lives only in settings (key "push"),
-- and a message never carries a person's words, an app's page or name, a link code or a phone: only how many, which kind and
-- the report's number.
--
--   {"on": false, "url": "https://ntfy.sh", "topic": ""}     nothing is sent while it is off or has no topic
--
--  - A report of something harmful or upsetting is told at once. Any other report: one message an hour at most, saying how
--    many there are. (After twelve harmful ones in an hour the rest are told together too, so nobody can bury his phone.)
--  - Today's AI money is told at 80% and when it is used up, once a day each; again only if the limit itself is changed.
--
-- pg_net sends only after the report is saved, and nothing here waits for an answer. Whatever goes wrong is caught, so a
-- report is always saved. A job every five minutes tells what the moment itself missed, and sends again what did not get
-- through. pg_cron and pg_net are in the database already.
insert into public.settings (key, value)
values ('push', '{"on": false, "url": "https://ntfy.sh", "topic": ""}'::jsonb)
on conflict (key) do nothing;

-- When each report was told to Julian. The ones from before today are taken as told.
do $do$
begin
  if not exists (select 1 from information_schema.columns c where c.table_schema = 'public' and c.table_name = 'reports' and c.column_name = 'told') then
    alter table public.reports add column told timestamptz;
    update public.reports set told = at where told is null;
  end if;
end
$do$;

create table if not exists public.push_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  kind text not null,
  title text not null,
  message text not null,
  priority integer not null default 3,
  tries integer not null default 1,
  req bigint
);
comment on table public.push_log is 'Every message sent to Julian''s phone (harm, report, money80, money100, or a test), and how often it was tried. req is pg_net''s number for the last try.';
create index if not exists push_log_at_idx on public.push_log (at desc);
alter table public.push_log enable row level security;
-- No policies on purpose: the key that ships in the app can read and write nothing here.
revoke all on public.push_log from anon, authenticated;

-- Hands one message to pg_net. Gives its number, or null when it may not be sent (then `why` says so).
create or replace function public.push_post(p_title text, p_message text, p_priority integer, out req bigint, out why text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  c jsonb := (select s.value from public.settings s where s.key = 'push');
begin
  if (c ->> 'on') is distinct from 'true' then
    why := 'off';
  elsif coalesce(c ->> 'topic', '') = '' then
    why := 'no topic';
  elsif c ->> 'topic' !~ '^[A-Za-z0-9_-]{20,64}$' then
    why := 'the topic must be 20 to 64 letters, figures, - or _';
  elsif coalesce(c ->> 'url', '') !~ '^https://' then
    why := 'no address';
  else
    req := net.http_post(
      url := c ->> 'url',
      body := jsonb_build_object('topic', c ->> 'topic', 'title', p_title, 'message', p_message, 'priority', p_priority),
      timeout_milliseconds := 8000
    );
    why := 'sent';
  end if;
end;
$$;

-- One message, sent and written down. To try it: select public.push_send('test', 'Test', 'This is a test.');
create or replace function public.push_send(p_kind text, p_title text, p_message text, p_priority integer default 3)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  p record;
begin
  select * into p from public.push_post(p_title, p_message, p_priority);
  if p.why = 'sent' then
    insert into public.push_log (kind, title, message, priority, req) values (p_kind, p_title, p_message, p_priority, p.req);
  end if;
  return p.why;
end;
$$;

-- The reports he has not been told about, in one message, if one may go now. The same, word for word, as in 20261222_6_apple.sql, so
-- that running this file again after that one undoes nothing: something wrong about health is told at once, as something harmful is.
create or replace function public.push_reports()
returns text
language plpgsql
security definer
set search_path = ''
set lock_timeout = '500ms'
as $$
declare
  ids bigint[];
  n integer;
  harm integer;
  last_id bigint;
  last_reason text;
  said text;
begin
  select array_agg(r.id), count(*), count(*) filter (where r.reason in ('harm', 'medical')), max(r.id) into ids, n, harm, last_id
  from public.reports r where r.told is null;
  if n = 0 then
    return 'nothing new';
  end if;
  if harm = 0 and exists (select 1 from public.push_log l where l.kind = 'report' and l.at > now() - interval '1 hour') then
    return 'waiting for the hour';
  end if;
  if harm > 0 and (select count(*) from public.push_log l where l.kind = 'harm' and l.at > now() - interval '1 hour') >= 12 then
    return 'waiting: twelve this hour';
  end if;
  select r.reason into last_reason from public.reports r where r.id = last_id;
  said := public.push_send(
    case when harm > 0 then 'harm' else 'report' end,
    case when harm > 0 then 'Report: harmful or upsetting' when n = 1 then 'New report' else 'New reports' end,
    case
      when n = 1 and last_reason = 'medical' then 'One new report, number ' || last_id || ', about health. Please look at it today.'
      when n = 1 and harm = 1 then 'One new report, number ' || last_id || '. Please look at it today.'
      when harm > 0 then n || ' new reports, ' || case when harm = n then 'all' else harm::text end || ' of them harmful or upsetting. The latest is number ' || last_id || '. Please look at them today.'
      when n = 1 then 'One new report, number ' || last_id || ': ' || case last_reason when 'broken' then 'it does not work properly.' when 'copied' then 'it copies somebody else.' else 'something else.' end
      else n || ' new reports since the last message. The latest is number ' || last_id || '.'
    end,
    case when harm > 0 then 4 else 3 end
  );
  if said = 'sent' then
    update public.reports set told = now() where id = any (ids) and told is null;
  end if;
  return said;
end;
$$;

-- Today's AI money, at 80% and when it is used up: once a day each, and never 80% after the other.
create or replace function public.push_money()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  b record;
  ai jsonb := (select s.value from public.settings s where s.key = 'ai');
  kept numeric;
  paid numeric; -- the second limit, up to where phones with a plan go on, once there are plans (functions/_shared/limits.ts)
  about numeric; -- the limit this message is about
  level integer;
  sums text;
begin
  select v.cap_usd, v.spent_usd, v.pct into b from public.ai_budget_now v limit 1;
  if not found or b.cap_usd is null then
    return 'no cap';
  end if;
  -- New builds stop a dollar short of the day's limit, or a fifth of it on a small day (KEPT_BACK in functions/make/index.ts).
  kept := least(1, b.cap_usd / 5);
  if jsonb_typeof(ai -> 'free') = 'object' and jsonb_typeof(ai -> 'daily_usd_paid') = 'number' and (ai ->> 'daily_usd_paid')::numeric > b.cap_usd then
    paid := (ai ->> 'daily_usd_paid')::numeric;
  end if;
  about := case when b.spent_usd >= paid - kept then paid else b.cap_usd end;
  level := case when b.spent_usd >= about - kept then 100 when b.pct >= 80 then 80 end;
  if level is null then
    return 'under 80%';
  end if;
  -- Once a day for each limit. A message names the limit it was about, so when that has been changed since, he is told again.
  if exists (
    select 1 from public.push_log l
    where l.at >= date_trunc('day', now()) and (l.kind = 'money100' or (level = 80 and l.kind = 'money80'))
      and (b.cap_usd <= 0 or l.message like '%of $' || to_char(about, 'FM999990.00') || '%')
  ) then
    return 'told today';
  end if;
  sums := '$' || to_char(b.spent_usd, 'FM999990.00') || ' of $' || to_char(about, 'FM999990.00');
  return public.push_send(
    'money' || level,
    case when b.cap_usd <= 0 then 'No AI money left this month' when about = paid then 'Today''s AI money is used up, for people with a plan too' when level = 100 then 'Today''s AI money is used up' else '80% of today''s AI money is used' end,
    case
      when b.cap_usd <= 0 then 'Nobody can make or change an app until there is more.'
      when level = 100 then sums || '. The rest is kept to finish the apps already begun. '
        || case when about < paid then 'People with a plan go on, up to $' || to_char(paid, 'FM999990.00') || '. Nobody else can make or change an app until tomorrow.' else 'Nobody can make or change an app until tomorrow.' end
      else sums || ' so far. When it is used up, making and changing apps stops until tomorrow.'
    end,
    case when level = 100 then 4 else 3 end
  );
end;
$$;

-- What did not get through (the service was busy, or down) is sent again every five minutes, for about an hour.
create or replace function public.push_again()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  l record;
  p record;
  n integer := 0;
begin
  for l in
    select g.id, g.title, g.message, g.priority
    from public.push_log g join net._http_response h on h.id = g.req
    where g.at > now() - interval '6 hours' and g.tries < 12 and (h.status_code is null or h.status_code not between 200 and 299)
  loop
    select * into p from public.push_post(l.title, l.message, l.priority);
    if p.why = 'sent' then
      update public.push_log set tries = tries + 1, req = p.req where id = l.id;
      n := n + 1;
    end if;
  end loop;
  return n;
end;
$$;

-- As a report is saved. Nothing that happens in here can stop it being saved.
create or replace function public.push_on_report()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.push_reports();
  exception when others then
    raise warning 'push_reports: %', sqlerrm;
  end;
  return null;
end;
$$;
create or replace trigger reports_push after insert on public.reports for each row execute function public.push_on_report();

-- Every five minutes, each part on its own, so one that fails never stops the others.
create or replace function public.push_tick()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.push_again();
  exception when others then
    raise warning 'push_again: %', sqlerrm;
  end;
  begin
    perform public.push_reports();
  exception when others then
    raise warning 'push_reports: %', sqlerrm;
  end;
  begin
    perform public.push_money();
  exception when others then
    raise warning 'push_money: %', sqlerrm;
  end;
end;
$$;

-- These run with the owner's rights, so nobody else may call them: not the key that ships in the app, not a signed-in user.
revoke all on function public.push_post(text, text, integer) from public, anon, authenticated;
revoke all on function public.push_send(text, text, text, integer) from public, anon, authenticated;
revoke all on function public.push_reports() from public, anon, authenticated;
revoke all on function public.push_money() from public, anon, authenticated;
revoke all on function public.push_again() from public, anon, authenticated;
revoke all on function public.push_on_report() from public, anon, authenticated;
revoke all on function public.push_tick() from public, anon, authenticated;

-- At 2, 7, 12... minutes past: after midnight's job has written the new day's money (ai-budget, 00:01).
select cron.schedule('push', '2-59/5 * * * *', 'select public.push_tick()');
