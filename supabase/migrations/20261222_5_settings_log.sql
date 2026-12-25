-- NOT TO BE RUN (22 December 2026). 20261222_6_apple.sql does all of this, and does not write whole rows down: this one put the
-- signing key into its log when it was run after that one (the review of the server). It stays because the server check proves that
-- file 6 cleans up after it.
-- The next lines make sure of it: the live database is called postgres, the ones the check makes are not (25 December 2026).
do $$ begin
  if current_database() = 'postgres' then raise exception 'NOT TO BE RUN: 20261222_5_settings_log.sql writes keys into a log. File 6 does its work.'; end if;
end $$;
--
-- Every change to a switch or a limit on the server is written down by the database itself (22 December 2026, row 8.5 of
-- tests/launch.md): what it was, what it became, when, and by which login. Apple's rule 2.5.19 asks us to be able to say what
-- can be changed after a review and what was, and a list kept by hand misses the change made in a hurry.
--
-- It only adds: one table nobody outside can read, and three triggers. Nothing that exists is altered.
create table if not exists public.settings_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  what text not null,        -- which table: settings or link_codes
  key text not null,         -- the row: 'ai', 'blocked', a link code
  did text not null,         -- INSERT, UPDATE or DELETE
  was jsonb,
  now jsonb,
  by_role text not null default session_user
);
alter table public.settings_log enable row level security; -- no policy: only the owner and the server's own key read it
revoke all on public.settings_log from public, anon, authenticated;

create or replace function public.settings_note()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  o jsonb := case when tg_op = 'INSERT' then null else to_jsonb(old) end;
  n jsonb := case when tg_op = 'DELETE' then null else to_jsonb(new) end;
begin
  -- A row written over with the same thing in it is not a change.
  if (o - 'updated_at') is distinct from (n - 'updated_at') then
    insert into public.settings_log (what, key, did, was, now)
    values (tg_table_name, coalesce(n ->> 'key', o ->> 'key', n ->> 'code', o ->> 'code', '?'), tg_op, o, n);
  end if;
  return null; -- an AFTER trigger: nothing waits for it, and what it returns is not used
end;
$$;
revoke all on function public.settings_note() from public, anon, authenticated;

drop trigger if exists settings_note on public.settings;
create trigger settings_note after insert or update or delete on public.settings
  for each row execute function public.settings_note();
drop trigger if exists settings_note on public.link_codes;
create trigger settings_note after insert or update or delete on public.link_codes
  for each row execute function public.settings_note();

-- To read it:  select at, what, key, did, was, now, by_role from public.settings_log order by id desc limit 50;
