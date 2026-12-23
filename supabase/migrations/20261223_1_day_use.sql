-- One count for each day, of whatever has to be counted for an internet address or a link (23 December 2026).
-- supabase/functions/_shared/limits.ts says what is counted, how many there may be, and why. It only adds: one table and one function. Made to
-- be run as often as anyone likes, before the functions that ask it.
--
-- `who` is the code our functions make from an address (codeOf in limits.ts), never the address, or a link's code. No phone's name stands
-- beside it. The days before go when the first caller of a new day comes, as in ai_address. "unlogged": not copied anywhere, and empty after a crash.
create unlogged table if not exists public.day_use (
  day date not null default current_date,
  what text not null check (length(what) between 1 and 40),
  who text not null check (length(who) between 1 and 40),
  n integer not null default 0,
  primary key (day, what, who)
);
comment on table public.day_use is 'What was used today under each code made from an internet address, and by each link. Never an address, never a phone.';

-- Counts `p_add` more, when there is room for `p_room` under `p_most`: true. When there is not, nothing is counted: false. One caller at a time
-- for each row, so however many come together, each finds the ones before it. Under nothing it gives back what was counted too much.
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
  insert into public.day_use as u (day, what, who, n) values (today, p_what, p_who, 0) on conflict (day, what, who) do nothing;
  update public.day_use u set n = greatest(0, u.n + p_add)
  where u.day = today and u.what = p_what and u.who = p_who and (p_add < 0 or u.n + greatest(p_room, p_add) <= p_most);
  return found;
end;
$$;

alter table public.day_use enable row level security; -- no policy: only the server's own key reads it
revoke all on public.day_use from public, anon, authenticated;
grant select, insert, update, delete on public.day_use to service_role;
revoke all on function public.day_count(text, text, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.day_count(text, text, integer, integer, integer) to service_role;
