-- Nothing in kept is older than a year: the privacy page says "for up to a year, then deleted". Until now that ran only when
-- Julian opened his private page (functions/keep, op list), so with nobody looking nothing was ever deleted. Every night
-- from now on, at 03:20 UTC (22 December 2026). In a file of its own, because Supabase asks Julian before it runs anything
-- that deletes. To stop it: select cron.unschedule('kept-year');
select cron.schedule('kept-year', '20 3 * * *', $$delete from public.kept where at < now() - interval '365 days'$$);
