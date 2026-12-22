-- Nothing in public.builds is kept for more than about an hour (22 December 2026, row 10.2 of tests/launch.md): every ten minutes,
-- what was last written over an hour ago goes. It is what is left of apps that nobody came back for. What a phone does pick up goes
-- as it is picked up (supabase/functions/make/hold.ts). In a file of its own, because Supabase asks Julian before it runs anything that
-- deletes. To stop it: select cron.unschedule('builds-old');
select cron.schedule('builds-old', '*/10 * * * *', $$delete from public.builds where at < now() - interval '1 hour'$$);
