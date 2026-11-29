-- Keeps bookings/tent_stays in step with StayBoost every ten minutes.
-- Calls the sync-stayboost-bookings Edge Function with the service-role key that
-- the email queue already keeps in Vault. Idempotent: re-running replaces the job.
-- The function does nothing harmful until STAYBOOST_FEED_TOKEN is configured; it
-- only records "not configured" in app_settings.stayboost_sync_status.
do $migration$
begin
  if exists (select 1 from pg_extension where extname = 'pg_cron')
     and exists (select 1 from pg_extension where extname = 'pg_net') then
    perform cron.unschedule(jobid) from cron.job where jobname = 'sync-stayboost-bookings';
    perform cron.schedule(
      'sync-stayboost-bookings',
      '*/10 * * * *',
      $job$
      select net.http_post(
        url := 'https://cmqajoqwafkjyvfbgsmq.supabase.co/functions/v1/sync-stayboost-bookings',
        headers := jsonb_build_object(
          'Content-Type', 'application/json',
          'Authorization', 'Bearer ' || (
            select decrypted_secret from vault.decrypted_secrets
            where name = 'email_queue_service_role_key'
            limit 1
          )
        ),
        body := '{}'::jsonb,
        timeout_milliseconds := 60000
      )
      where exists (select 1 from vault.decrypted_secrets where name = 'email_queue_service_role_key');
      $job$
    );
  end if;
end
$migration$;
