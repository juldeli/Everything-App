-- What the AI has written so far for an app that is being made, so that a phone that locked, lost its signal or was switched off
-- can pick it up (22 December 2026, row 10.2 of tests/launch.md). supabase/functions/make/hold.ts writes and reads it.
--
-- Until this has been run, and before a phone sends a `job`, everything works as it did: the functions go on without the table.
-- Made to be run as often as anyone likes. It only adds.
--
-- WHAT IS IN IT: a row for each step of an app being made, with the text the AI wrote for it. Never anything that somebody saved in
-- an app, never their name. A row goes as soon as its phone says that it has it, when Stop is pressed, and, whatever happened,
-- about an hour after it was last written (20261222_9b_builds_old.sql, in a file of its own because Supabase asks Julian before it
-- runs anything that deletes). It has a column called device, so "Delete my data" takes a phone's rows too (public.forget_phone).
--
-- "unlogged": the database writes each version down once and not twice, since a row is written again every few seconds for a few
-- minutes and then thrown away. If the database itself stops and starts, the table is empty after it, and a phone asks again.
create unlogged table if not exists public.builds (
  job text primary key check (job ~ '^[A-Za-z0-9_-]{22,40}$'), -- made up by the phone for this one step, and nowhere else
  device text not null, -- the phone's random name: nobody else is given the row
  kind text not null, -- which step
  state text not null default 'writing' check (state in ('writing', 'done', 'failed')),
  text text not null default '',
  at timestamptz not null default now() -- when it was last written: thirty seconds of nothing means that whoever was writing has stopped
);
comment on table public.builds is 'What the AI has written so far for an app being made, until its phone has it. About an hour at most.';
alter table public.builds enable row level security; -- no policy: only the server's own key reads it
revoke all on public.builds from public, anon, authenticated;
-- To see how much is there (never what):  select kind, state, count(*), min(at) from public.builds group by 1, 2;
