-- El formulario es público: cualquiera puede escribir el correo de un cliente existente.
-- Antes, esa solicitud cambiaba el nombre guardado del cliente. Ahora el nombre enviado queda
-- en la solicitud y kc_clients conserva el suyo.
alter table kc_contact_requests add column full_name text;

create or replace function kc_submit_contact_request(
    p_full_name text, p_email text, p_message text, p_service_names text[], p_ip_hash text, p_user_agent text
) returns uuid language plpgsql security definer set search_path = public as $$
declare kc_client_id uuid; kc_request_id uuid;
begin
    insert into kc_clients(full_name, email) values (p_full_name, p_email)
    on conflict ((lower(email))) do update set updated_at = now()
    returning id into kc_client_id;
    insert into kc_contact_requests(client_id, full_name, message, ip_hash, user_agent)
    values (kc_client_id, p_full_name, p_message, p_ip_hash, left(p_user_agent, 400)) returning id into kc_request_id;
    insert into kc_contact_request_services(request_id, service_id)
    select kc_request_id, s.id from kc_services s
    where s.is_active and s.name = any(coalesce(p_service_names, array[]::text[]));
    return kc_request_id;
end;
$$;
