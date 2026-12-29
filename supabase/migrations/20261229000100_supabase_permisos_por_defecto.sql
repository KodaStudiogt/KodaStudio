-- Omitir este archivo al migrar a Postgres que no sea Supabase.
-- Supabase da por defecto todos los permisos a anon y authenticated sobre cada objeto nuevo de public:
-- una tabla creada sin RLS quedaba abierta a internet. Desde aquí los objetos nuevos nacen cerrados.
-- El proyecto se comparte (kc_, bt_, kly_): cada migración nueva debe dar los grant que necesite, por ejemplo
--   grant select on public.mi_tabla to anon;   grant execute on function public.mi_funcion() to authenticated;
-- Los objetos que ya existen no cambian.
alter default privileges for role postgres in schema public revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public revoke execute on functions from anon, authenticated;
alter default privileges for role postgres revoke execute on functions from public;

-- Las secuencias de kc_ no las usa nadie fuera del rol de servicio.
revoke all on sequence kc_services_id_seq from anon, authenticated;
