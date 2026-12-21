-- 21 Dec 2026: cache tokens kept apart (orders E3)
alter table ai_calls add column if not exists cache_write integer, add column if not exists cache_read integer;
