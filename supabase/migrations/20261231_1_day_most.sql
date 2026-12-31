-- No single day gets more than budget.most_usd, however much of the month is left (31 December 2026). Whatever a quiet month does not use was
-- shared over the days that remain, so its last days could open very high: after 29 days at $4, the 30th opened at $41 and the 31st, if nothing
-- was spent on the 30th, at $83. Launch day is a Saturday the 30th. With no most_usd in settings `budget`, everything is as before.
-- Way back: update public.settings set value = value - 'most_usd' where key = 'budget'; then select public.ai_budget_set();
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
  return least(greatest(0, floor((month_usd - keep_usd - spent_before) / days_left * 100) / 100), (b ->> 'most_usd')::numeric);
end;
$$;
revoke all on function public.ai_budget_share() from public, anon, authenticated;
update public.settings set value = value || '{"most_usd": 20}'::jsonb where key = 'budget';
