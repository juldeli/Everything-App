-- The free app and the free change before paying, counted on our side, and which phones have a plan (22 December 2026, row 6.5 of
-- tests/launch.md). supabase/functions/_shared/free.ts reads and writes both. Nothing is written in either until settings "ai"
-- holds a "free", so this file can be run long before that.
--
-- Made to be run as often as anyone likes. Both have a column called device, so "Delete my data" empties them for a phone too
-- (public.forget_phone in 20261222_6_apple.sql).

-- What a phone has had of what is free: one row for each app or change that was made and opened. Nothing about what it was.
create table if not exists public.free_used (
  device text not null,
  what text not null check (what in ('build', 'fix')),
  one text not null, -- the app's own random name on the phone, so telling it twice counts it once
  at timestamptz not null default now(),
  primary key (device, what, one)
);
comment on table public.free_used is 'The free app and the free change each phone has had, counted once each has been made and opened.';
alter table public.free_used enable row level security; -- no policy: only the server's own key reads it
revoke all on public.free_used from public, anon, authenticated;

-- What the shop last said about a phone's plan, so that it is not asked before every step of every app.
create table if not exists public.plans (
  device text primary key,
  who text not null, -- the name the shop made up for this phone. It says nothing about the person
  until timestamptz not null, -- the day the plan is open until; 1970 when there is none
  checked timestamptz not null default now()
);
-- Whether what is open is only in its free days (phone_usd in _shared/limits.ts). Here as well as in 20261222_9_limits.sql, so that the two files
-- may be run in either order: that one adds it only when this table is there already, and without the column no plan is written down at all.
alter table public.plans add column if not exists trial boolean not null default false;
comment on table public.plans is 'Until when each phone''s plan is open, as the shop said when it was last asked.';
alter table public.plans enable row level security;
revoke all on public.plans from public, anon, authenticated;

-- To see how the free ones are used:
--   select what, count(*) from public.free_used group by 1;
-- To give a phone its free app back:
--   delete from public.free_used where device = '...' and what = 'build';
