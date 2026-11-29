# Base de datos

## Modelo

```mermaid
erDiagram
    kc_clients ||--o{ kc_contact_requests : recibe
    kc_contact_requests ||--o{ kc_contact_request_services : incluye
    kc_services ||--o{ kc_contact_request_services : clasifica
    kc_clients ||--o{ kc_projects : contrata
    kc_contact_requests o|--o{ kc_projects : origina
    kc_projects ||--o{ kc_project_services : incluye
    kc_services ||--o{ kc_project_services : clasifica
```

- `kc_clients`: datos de contacto, con unicidad de correo sin distinguir mayúsculas. `full_name` es el nombre del primer envío con ese correo; un envío posterior con el mismo correo no lo cambia.
- `kc_services`: catálogo canónico compartido por solicitudes y proyectos.
- `kc_contact_requests`: mensajes recibidos, nombre escrito en ese envío (`full_name`; null en las solicitudes anteriores al 2026-11-29), estado comercial, huella de IP del límite de uso (`ip_hash`) y entrega de correo. `user_agent` ya no se rellena y queda vacío.
- `kc_contact_request_services`: servicios solicitados en cada contacto.
- `kc_projects`: proyectos y su ciclo de vida, vinculables a una solicitud.
- `kc_project_services`: servicios contratados por proyecto.

El esquema central está en `supabase/migrations/20261120000000_core_schema.sql` y usa Postgres estándar, más `pgcrypto` para UUID. La migración `20261120000100_supabase_security.sql` solo corresponde a Supabase: habilita RLS sin políticas públicas y concede RPC al rol de servicio. Omitirla en otro proveedor y aplicar allí los permisos apropiados.

| Migración | Portable | Contenido |
| --- | --- | --- |
| `20261120000000_core_schema.sql` | Sí | Tablas, índices, disparadores y RPC iniciales |
| `20261120000100_supabase_security.sql` | No (Supabase) | RLS y permisos de las RPC |
| `20261129000000_contact_privacy.sql` | Sí | Columna `kc_contact_requests.full_name`; RPC `kc_submit_contact_request` de 5 argumentos (sin `user_agent`, sin sobrescribir `kc_clients.full_name`); función `kc_purge_contact_ip_hash()`; vaciado inicial |
| `20261129000100_supabase_contact_privacy_security.sql` | No (Supabase) | Retira a `anon` y `authenticated` la ejecución de las funciones nuevas; la RPC nueva solo para `service_role` |
| `20261129000200_supabase_ip_hash_purge_cron.sql` | No (Supabase con pg_cron) | Activa `pg_cron` y programa el vaciado cada hora |

### RPC `kc_submit_contact_request`

La Edge Function llama a `kc_submit_contact_request(p_full_name, p_email, p_message, p_service_names, p_ip_hash)`. Si el correo ya existe en `kc_clients`, solo se actualiza `updated_at` (para obtener el id); el nombre enviado queda en `kc_contact_requests.full_name`.

La firma anterior de 6 argumentos (con `p_user_agent`) se mantiene solo como transición: delega en la nueva e ignora el user agent, para que la versión anterior de la función siga funcionando entre `supabase db push` y el redespliegue. Cuando la función nueva esté desplegada, se puede eliminar con una migración nueva:

```sql
drop function kc_submit_contact_request(text,text,text,text[],text,text);
```

## Conservación de datos

| Dato | Para qué sirve | Plazo |
| --- | --- | --- |
| `kc_contact_requests.ip_hash` | Límite de solicitudes por conexión (ventana de 10 minutos) | Se vacía cuando la solicitud tiene más de 2 días |
| `kc_contact_requests.user_agent` | Ninguno | Ya no se guarda; los valores anteriores se vaciaron en la migración |

`ip_hash` es un HMAC-SHA-256 de la IP con el secreto `IP_HASH_SALT` como clave (obligatorio, al menos 32 caracteres). Sin conocer el secreto no se puede revertir por fuerza bruta.

`kc_purge_contact_ip_hash()` vacía los `ip_hash` de más de 2 días y cualquier `user_agent`, y devuelve cuántas filas cambió. Ese vaciado no modifica `updated_at`: el disparador `kc_contact_requests_updated_at` ignora los cambios que solo afectan a `ip_hash` y `user_agent`.

**Programación con pg_cron.** La migración `20261129000200_supabase_ip_hash_purge_cron.sql` ejecuta `create extension if not exists pg_cron` y crea la tarea `kc_purge_contact_ip_hash`, que se ejecuta cada hora, en el minuto 17, así que ninguna huella dura más de 2 días y 1 hora. Si la extensión no está disponible en el proyecto, esa migración falla (las anteriores ya quedan aplicadas): actívala en Supabase › Database › Extensions › `pg_cron` y vuelve a ejecutar `supabase db push`. Para comprobarla:

```sql
select jobname, schedule, command, active from cron.job where jobname = 'kc_purge_contact_ip_hash';
select status, return_message, start_time from cron.job_run_details
where jobid = (select jobid from cron.job where jobname = 'kc_purge_contact_ip_hash')
order by start_time desc limit 5;
```

**Sin pg_cron** (otro Postgres, o si se prefiere no depender de la extensión), hay dos alternativas:

- Programar `select public.kc_purge_contact_ip_hash();` con el programador del sistema o del proveedor (cron del servidor, tarea programada del proveedor), con un rol que solo pueda ejecutar esa función, al menos una vez al día.
- Llamarla desde la propia Edge Function después de guardar cada solicitud. No necesita ninguna extensión, pero si no llegan solicitudes las huellas antiguas no se vacían hasta el siguiente envío.

## Preparar para futuros proyectos

Agrega servicios al catálogo sin cambiar el contrato de solicitudes. Cada solicitud puede originar cero o varios proyectos; cada proyecto puede combinar servicios. Los datos personales del cliente viven una sola vez en `kc_clients`, mientras que cada contacto conserva su propio mensaje y estado. Conserva los nombres `kc_*` de tablas y funciones para evitar colisiones con otros módulos.

## Migración a otro Postgres

Aplica únicamente las migraciones portables (ver la tabla de arriba) y revisa que el proveedor permita instalar `pgcrypto`. No ejecutes las migraciones específicas de Supabase; aplica allí los permisos equivalentes y programa `kc_purge_contact_ip_hash()` por otro medio. Para respaldos desde una instalación PostgreSQL:

```sh
pg_dump --format=custom --no-owner --no-acl --file=kodastudio.dump "$DATABASE_URL"
pg_restore --no-owner --no-acl --dbname="$TARGET_DATABASE_URL" kodastudio.dump
```

Para llevar solo este esquema, exporta el esquema `public` filtrando el esquema de la aplicación según tu política de migración; documenta y configura por separado roles, permisos y secretos del nuevo proveedor.
