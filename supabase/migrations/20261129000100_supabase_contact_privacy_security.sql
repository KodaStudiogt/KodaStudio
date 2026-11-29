-- Omitir este archivo al migrar a Postgres que no sea Supabase.
-- Supabase concede EXECUTE a anon y authenticated en cada función nueva de public: se retira.
revoke execute on function kc_submit_contact_request(text,text,text,text[],text) from public, anon, authenticated;
grant execute on function kc_submit_contact_request(text,text,text,text[],text) to service_role;
revoke execute on function kc_purge_contact_ip_hash() from public, anon, authenticated;
