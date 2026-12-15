-- Defensa en profundidad para las tablas del formulario de contacto.
-- RLS ya bloquea a anon/authenticated (no hay políticas), pero además se les quitan
-- los permisos de tabla: si algún día se desactiva RLS por error, siguen sin acceso.
-- Solo la Edge Function `contact` (service_role) lee y escribe estas tablas.
-- Omitir este archivo al migrar a Postgres que no sea Supabase.

revoke all on table kc_clients, kc_services, kc_contact_requests,
    kc_contact_request_services, kc_projects, kc_project_services
    from anon, authenticated;

-- La función del trigger no necesita ser invocable desde la API.
revoke execute on function kc_set_updated_at() from public, anon, authenticated;

-- Límite al user agent guardado (la Edge Function ya lo recorta a 400).
alter table kc_contact_requests
    add constraint kc_contact_requests_user_agent_len
    check (user_agent is null or char_length(user_agent) <= 1000) not valid;
