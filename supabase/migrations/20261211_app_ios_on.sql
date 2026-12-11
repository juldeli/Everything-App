-- Julian, 11 December 2026, 18:41: "yes turn on the AI". The App Store build's shared code: everyone who installs the
-- iPhone app uses it, 12 calls a day per phone (about four apps), 600 a day for the code as a whole, inside the daily
-- spend cap in settings.ai. It has to be on before Apple's first review, so the reviewer sees the AI.
insert into public.link_codes (code, note, owner, ai, daily_calls, device_calls)
values ('app-ios', 'The App Store build: everyone who installs it, limited per phone', false, true, 600, 12)
on conflict (code) do update set ai = true, daily_calls = excluded.daily_calls, device_calls = excluded.device_calls;
