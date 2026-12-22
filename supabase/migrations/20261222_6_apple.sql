-- What the App Store version's checks need from the database (22 December 2026, rows 2.2, 3.2, 5.6 and 8.2 of
-- tests/launch.md). Made to be run as often as anyone likes: each thing is made only where it is missing, and nobody's rows
-- are changed but the old test codes, which are switched off.

-- 1. The log of changes to settings and link_codes (20261222_5_settings_log.sql), without a secret in it. That file writes down
-- whole rows, and some of them are secrets: the key below, the lead's own word, the name Julian's phone listens to, a link
-- that works. So from here on a value is shown only where it is plain numbers and switches; of every other row only the names
-- of what changed are kept, of the block list how many are on it, and of a link its first four letters. Works with that file
-- run before it or not at all.
create table if not exists public.settings_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  what text not null,
  key text not null,
  did text not null,
  was jsonb,
  now jsonb,
  by_role text not null default session_user
);
alter table public.settings_log enable row level security; -- no policy: only the owner and the server's own key read it
revoke all on public.settings_log from public, anon, authenticated;
alter table public.settings_log add column if not exists changed text[] not null default '{}';

create or replace function public.settings_note()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  old_row jsonb := case when tg_op = 'INSERT' then '{}'::jsonb else to_jsonb(old) end;
  new_row jsonb := case when tg_op = 'DELETE' then '{}'::jsonb else to_jsonb(new) end;
  ours boolean := tg_table_name = 'settings';
  k text := coalesce(new_row ->> case when ours then 'key' else 'code' end, old_row ->> case when ours then 'key' else 'code' end, '?');
  a jsonb;
  b jsonb;
  names text[];
  plain boolean;
begin
  if ours then
    a := coalesce(old_row -> 'value', '{}'::jsonb);
    b := coalesce(new_row -> 'value', '{}'::jsonb);
    if jsonb_typeof(a) <> 'object' then a := jsonb_build_object('value', a); end if;
    if jsonb_typeof(b) <> 'object' then b := jsonb_build_object('value', b); end if;
    plain := k in ('ai', 'net', 'budget');
  else
    a := old_row - 'code' - 'note' - 'created_at';
    b := new_row - 'code' - 'note' - 'created_at';
    plain := true;
  end if;
  select coalesce(array_agg(n order by n), '{}') into names
  from (select jsonb_object_keys(a) as n union select jsonb_object_keys(b)) x
  where a -> n is distinct from b -> n;
  if cardinality(names) = 0 and tg_op = 'UPDATE' then
    if ours or old_row is not distinct from new_row then
      return null; -- written over with the same thing in it, which is no change
    end if;
    names := array['note'];
  end if;
  insert into public.settings_log (what, key, did, changed, was, now)
  values (
    tg_table_name,
    case when ours or k = 'app-ios' then k else left(k, 4) || '...' end,
    tg_op,
    names,
    case when plain then (select jsonb_object_agg(n, a -> n) from unnest(names) n where a ? n) end,
    case
      when plain then (select jsonb_object_agg(n, b -> n) from unnest(names) n where b ? n)
      when k = 'blocked' then (select jsonb_object_agg(e.key, jsonb_array_length(e.value)) from jsonb_each(b) e where jsonb_typeof(e.value) = 'array')
    end
  );
  return null;
exception
  when others then
    -- Never in the way of the change itself.
    raise warning 'settings_log: %', sqlerrm;
    return null;
end;
$$;
revoke all on function public.settings_note() from public, anon, authenticated;
drop trigger if exists settings_note on public.settings;
create trigger settings_note after insert or update or delete on public.settings for each row execute function public.settings_note();
drop trigger if exists settings_note on public.link_codes;
create trigger settings_note after insert or update or delete on public.link_codes for each row execute function public.settings_note();
-- What the first file may have written down whole before this one ran.
update public.settings_log set was = null, now = null where what = 'settings' and key not in ('ai', 'net', 'budget', 'blocked') and (was is not null or now is not null);
update public.settings_log set was = was - 'code' - 'note', now = now - 'code' - 'note', key = left(key, 4) || '...' where what = 'link_codes' and key <> 'app-ios' and key not like '%...';
update public.settings_log set was = null, now = null where what = 'settings' and key = 'blocked' and (was ? 'value' or now ? 'value');
-- To read it:  select at, what, key, did, changed, was, now, by_role from public.settings_log order by id desc limit 50;

-- 2. The key a passed wish is signed with (supabase/functions/make/wish.ts). Made here, by the database, so it is in no file and
-- nobody has to see it. With no key nothing can be passed, so the App Store version builds nothing. A new key, for whatever
-- reason, only means that wishes passed before it are read once more:
--   update public.settings set value = jsonb_build_object('key', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')) where key = 'pass';
insert into public.settings (key, value)
values ('pass', jsonb_build_object('key', replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')))
on conflict (key) do nothing;

-- 3. The old test codes (chk-...) are printed in this public repository, so none of them may use the AI any more. The lead's
-- own way to test is settings "test" (supabase/functions/_shared/who.ts), which is not made here: until it is, there is none.
update public.link_codes set ai = false where code like 'chk-%' and ai;

-- 4. How often each row of the table (supabase/functions/make/rules.ts) turns something down: the row's number and the day, with
-- nothing about who asked or what for.
create table if not exists public.refusals (
  day date not null default current_date,
  row_no text not null check (row_no ~ '^R[0-9]{1,3}$'),
  n integer not null default 0,
  primary key (day, row_no)
);
comment on table public.refusals is 'How many wishes and finished apps each row of the will-not-build table turned down, by day. Nothing about who or what.';
alter table public.refusals enable row level security;
revoke all on public.refusals from anon, authenticated;
create or replace function public.count_refusal(p_row text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.refusals as r (day, row_no, n) values (current_date, p_row, 1)
  on conflict (day, row_no) do update set n = r.n + 1;
$$;
revoke all on function public.count_refusal(text) from public, anon, authenticated;
grant execute on function public.count_refusal(text) to service_role;

-- 5. A report says when it was looked at and when it was answered, and its phone can ask (functions/report, op "state"). Two more
-- reasons to report something. To mark one:
--   update public.reports set seen = now() where id = 12;        update public.reports set answered = now() where id = 12;
alter table public.reports add column if not exists seen timestamptz, add column if not exists answered timestamptz;
do $do$
declare
  c record;
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.reports'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%medical%') then
    for c in select conname from pg_constraint where conrelid = 'public.reports'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%harm%' loop
      execute format('alter table public.reports drop constraint %I', c.conname);
    end loop;
    alter table public.reports add constraint reports_reason_check check (reason in ('harm', 'medical', 'copied', 'broken', 'other'));
  end if;
end
$do$;

-- The message to Julian, as in 20261222_3_push.sql, with the two new reasons: something wrong about health is told at once, as
-- something harmful is.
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

-- 6. "Delete my data" (functions/keep, forget-all): everything with this phone's random name on it, in every table that has a place
-- for one, at once. A table made later with a column called device is in it from the day it is made. Two things stay, without
-- the name: what each call to the AI cost (so the day's limit on money still adds up), and the block list (or this would be the
-- way round it). Gives how many rows it dealt with.
create or replace function public.forget_phone(p_device text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  t record;
  k integer;
  total integer := 0;
begin
  if p_device is null or p_device !~ '^[A-Za-z0-9_-]{6,40}$' then
    return 0;
  end if;
  update public.ai_calls set device = '', wish = null, result = null, gap = null where device = p_device;
  get diagnostics k = row_count;
  total := total + k;
  for t in
    select c.table_name::text as name
    from information_schema.columns c
    join information_schema.tables b on b.table_schema = c.table_schema and b.table_name = c.table_name and b.table_type = 'BASE TABLE'
    where c.table_schema = 'public' and c.column_name = 'device' and c.table_name <> 'ai_calls'
  loop
    execute format('delete from public.%I where device = $1', t.name) using p_device;
    get diagnostics k = row_count;
    total := total + k;
  end loop;
  return total;
end;
$$;
revoke all on function public.forget_phone(text) from public, anon, authenticated;
grant execute on function public.forget_phone(text) to service_role;
