-- 009: Runs the scholarship-check function every Monday morning. Needs 008 and the
-- scholarship-check Edge Function first. Safe to run more than once.
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'scholarship-check',
  '0 14 * * 1',
  $$ select net.http_post(url := 'https://rpqotlyfvelbjcprnkra.supabase.co/functions/v1/scholarship-check', timeout_milliseconds := 60000) $$
);
