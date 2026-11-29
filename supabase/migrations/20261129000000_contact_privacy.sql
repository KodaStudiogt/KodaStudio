-- Privacidad de las solicitudes de contacto (backlog T-68 y T-70; hallazgos I-3 e I-5).
-- Portable: Postgres estándar. Permisos y tarea programada en las dos migraciones siguientes (solo Supabase).

-- I-5: el nombre enviado se guarda en cada solicitud. Las filas anteriores quedan en null:
-- su nombre real pudo haberse sobrescrito y no se puede reconstruir.
alter table kc_contact_requests add column full_name text;

-- Vaciar ip_hash o user_agent es mantenimiento de privacidad, no un cambio de la solicitud:
-- no debe mover updated_at (estado comercial). Cualquier otro cambio lo sigue actualizando.
create function kc_contact_requests_set_updated_at() returns trigger language plpgsql set search_path = public as $$
declare kc_old kc_contact_requests; kc_new kc_contact_requests;
begin
    kc_old := old; kc_new := new;
    kc_old.ip_hash := null; kc_old.user_agent := null; kc_old.updated_at := null;
    kc_new.ip_hash := null; kc_new.user_agent := null; kc_new.updated_at := null;
    if kc_new is distinct from kc_old then new.updated_at := now(); end if;
    return new;
end;
$$;
drop trigger kc_contact_requests_updated_at on kc_contact_requests;
create trigger kc_contact_requests_updated_at before update on kc_contact_requests
    for each row execute function kc_contact_requests_set_updated_at();

-- I-5: en conflicto por correo no se toca full_name; el update solo existe para obtener el id.
-- I-3: ya no recibe ni guarda user_agent.
create function kc_submit_contact_request(
    p_full_name text, p_email text, p_message text, p_service_names text[], p_ip_hash text
) returns uuid language plpgsql security definer set search_path = public as $$
declare kc_client_id uuid; kc_request_id uuid;
begin
    insert into kc_clients(full_name, email) values (p_full_name, p_email)
    on conflict ((lower(email))) do update set updated_at = now()
    returning id into kc_client_id;
    insert into kc_contact_requests(client_id, full_name, message, ip_hash)
    values (kc_client_id, p_full_name, p_message, p_ip_hash) returning id into kc_request_id;
    insert into kc_contact_request_services(request_id, service_id)
    select kc_request_id, s.id from kc_services s
    where s.is_active and s.name = any(coalesce(p_service_names, array[]::text[]));
    return kc_request_id;
end;
$$;

-- Transición: la versión anterior (6 argumentos) delega en la nueva e ignora p_user_agent,
-- para que la función desplegada antes de este cambio siga funcionando hasta redesplegarla.
-- Se puede eliminar cuando la nueva versión de la Edge Function esté desplegada (ver base-de-datos/README.md).
create or replace function kc_submit_contact_request(
    p_full_name text, p_email text, p_message text, p_service_names text[], p_ip_hash text, p_user_agent text
) returns uuid language sql security definer set search_path = public as $$
    select kc_submit_contact_request(p_full_name, p_email, p_message, p_service_names, p_ip_hash);
$$;

-- I-3: plazo de conservación. ip_hash solo sirve para el límite de 10 minutos y se vacía a los 2 días;
-- user_agent no lo usa nadie y se vacía siempre. Devuelve el número de filas modificadas.
create function kc_purge_contact_ip_hash() returns integer language sql set search_path = public as $$
    with kc_purged as (
        update kc_contact_requests
        set ip_hash = case when created_at < now() - interval '2 days' then null else ip_hash end,
            user_agent = null
        where (ip_hash is not null and created_at < now() - interval '2 days') or user_agent is not null
        returning 1
    )
    select count(*)::integer from kc_purged;
$$;

-- Vaciado inicial: todos los user_agent y los ip_hash de más de 2 días.
select kc_purge_contact_ip_hash();
