-- What is still to be written for an app whose phone was put away (26 December 2026, job 4). supabase/functions/make/chain.ts writes and
-- reads it, and says how it works. It only adds, and can be run as often as anyone likes. Without it the functions go on as before.
--
-- WHAT IS IN IT: for each app that is being made while nobody looks, the steps still to come as the phone would have sent them: the wish,
-- the answers they tapped and the look. Never anything that somebody saved in an app. A row goes when its phone has the app, when the build
-- is left, after a day, and with "Delete my data" (it has a column called device, public.forget_phone).
create table if not exists public.chains (
  id text primary key check (id ~ '^[A-Za-z0-9_-]{22,40}$'), -- the name of its last step
  device text not null, -- the phone's random name
  steps jsonb not null check (jsonb_typeof(steps) = 'array'),
  state text not null default 'waiting' check (state in ('waiting', 'done', 'off')),
  step integer not null default -1, -- the last step that our server began by itself
  tries integer not null default 0,
  due timestamptz not null default now(), -- nothing new begins before that
  at timestamptz not null default now(),
  made timestamptz not null default now()
);
comment on table public.chains is 'What is still to be written for an app whose phone was put away. A day at most.';
create index if not exists chains_device_idx on public.chains (device);
alter table public.chains enable row level security; -- no policy: only the server's own key reads it
revoke all on public.chains from public, anon, authenticated;
-- To see how many went on without their phone (never what):  select state, step, tries, count(*) from public.chains group by 1, 2, 3;

-- The minder: once a minute, and only when there is something to do, it asks the function to look. The function starts what is due, and
-- begins once more what has stopped. The call carries nothing and can do nothing else.
create or replace function public.chains_tick()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.chains c
    where (c.state = 'waiting' and c.due <= now()) or c.made < now() - interval '1 day' or (c.state = 'done' and c.at < now() - interval '25 minutes')
  ) then
    perform net.http_post(
      url := 'https://wzlxbzkpatcvcgdozpmt.supabase.co/functions/v1/make',
      body := '{"kind": "mind"}'::jsonb,
      timeout_milliseconds := 8000
    );
  end if;
exception when others then
  raise warning 'the minder could not ask: %', sqlstate;
end;
$$;
revoke all on function public.chains_tick() from public, anon, authenticated;
select cron.schedule('chains', '* * * * *', 'select public.chains_tick()');
