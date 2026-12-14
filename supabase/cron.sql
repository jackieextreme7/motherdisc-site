-- Optional, run after schema.sql: hourly cleanup of expired tickets, nonces and old sessions (30-day retention).
create extension if not exists pg_cron;
select cron.schedule('motherdisc-purge', '17 * * * *', $$select purge_old()$$);
