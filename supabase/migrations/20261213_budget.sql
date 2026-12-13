-- The month's AI money, shared out a day at a time (Julian, 13 December 2026: "cap AI spend at five dollars a day or
-- whatever. Just calculate it such that we get the exact amount of value").
--
-- Every day gets an equal share of what is left of the month's limit (the Claude Console's, settings.budget.month_usd),
-- counted from what ai_calls has logged. Whatever a day does not use is still in what is left, so it is shared over the
-- days after it: nothing is wasted and the month never goes over. keep_usd is held back for calls already under way when
-- the last day's share runs out. A job just after midnight (UTC) writes the day's share into settings.ai.daily_usd,
-- which ai, make and net already check before every call. Run at any time of day, it gives the same answer (the share is
-- worked out from what was spent before the day began), so running it twice never hands out more.

insert into public.settings (key, value)
values ('budget', '{"month_usd": 200, "keep_usd": 1}'::jsonb)
on conflict (key) do nothing;

create or replace function public.ai_budget_share()
returns numeric
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  b jsonb := coalesce((select s.value from public.settings s where s.key = 'budget'), '{}'::jsonb);
  month_usd numeric := coalesce((b ->> 'month_usd')::numeric, 200);
  keep_usd numeric := coalesce((b ->> 'keep_usd')::numeric, 1);
  month_start timestamptz := date_trunc('month', now());
  day_start timestamptz := date_trunc('day', now());
  spent_before numeric;
  days_left integer;
begin
  select coalesce(sum(c.cost_usd), 0) into spent_before
  from public.ai_calls c
  where c.at >= month_start and c.at < day_start;
  days_left := greatest(1, (month_start + interval '1 month')::date - day_start::date);
  return greatest(0, floor((month_usd - keep_usd - spent_before) / days_left * 100) / 100);
end;
$$;
revoke all on function public.ai_budget_share() from public, anon, authenticated;

create or replace function public.ai_budget_set()
returns numeric
language plpgsql
security definer
set search_path = ''
as $$
declare
  share numeric := public.ai_budget_share();
begin
  update public.settings set value = jsonb_set(value, '{daily_usd}', to_jsonb(share)) where key = 'ai';
  return share;
end;
$$;
revoke all on function public.ai_budget_set() from public, anon, authenticated;

select cron.schedule('ai-budget', '1 0 * * *', $$select public.ai_budget_set()$$);
