-- Omitir este archivo al migrar a Postgres que no sea Supabase (o sin pg_cron): ver base-de-datos/README.md.
-- Si falla porque pg_cron no está disponible, actívalo en Supabase › Database › Extensions (pg_cron)
-- y vuelve a ejecutar `supabase db push`. Las migraciones anteriores ya habrán quedado aplicadas.
create extension if not exists pg_cron;

-- Cada hora, al minuto 17: ningún ip_hash dura más de 2 días y 1 hora.
select cron.unschedule(jobid) from cron.job where jobname = 'kc_purge_contact_ip_hash';
select cron.schedule('kc_purge_contact_ip_hash', '17 * * * *', 'select public.kc_purge_contact_ip_hash()');
