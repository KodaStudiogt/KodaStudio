# Dominio remitente verificado en Resend (`CONTACT_FROM_EMAIL`)

> **Estado:** bloqueado. El código ya está listo; falta que una persona con acceso al **DNS del dominio** y a la **cuenta de Resend** haga los pasos de esta guía. Relacionado con T-44 (backlog) y D-03 (decisiones pendientes).

## Por qué hace falta

La Edge Function `contact` (`supabase/functions/contact/index.ts`) envía el aviso de cada solicitud con Resend usando como remitente el secreto `CONTACT_FROM_EMAIL`. Si el secreto no existe o está vacío, usa el remitente de pruebas `Koda Studio <onboarding@resend.dev>`, que **solo entrega al correo dueño de la cuenta Resend**. Para que el aviso llegue a cualquier buzón de `CONTACT_TO_EMAIL`, el remitente tiene que pertenecer a un dominio verificado en Resend.

Comportamiento de la función respecto al remitente:

| Situación | Respuesta | `email_error` en `kc_contact_requests` |
| --- | --- | --- |
| `CONTACT_FROM_EMAIL` sin definir o vacío | Se usa `onboarding@resend.dev` | — (Resend rechaza si el destino no es el dueño: 502) |
| `CONTACT_FROM_EMAIL` con formato inválido | 503 `email_configuration` | `CONTACT_FROM_EMAIL con formato inválido` |
| Formato válido pero dominio no verificado en Resend | 502 `email_delivery` | `Resend HTTP <código>` (el detalle queda en los logs de la función) |
| Todo correcto | 200 `email_sent: true` | `null` y `email_sent_at` con fecha |

En todos los casos la solicitud **ya quedó guardada** antes de intentar el correo. Ni las respuestas ni los logs incluyen valores de secretos.

## 0. Antes de empezar

- Confirmar D-03: el dominio de la marca (el sitio usa `kodastudio.com` como supuesto) está comprado y se sabe **quién administra su DNS**. Si el dominio final es otro, sustitúyelo en todos los ejemplos.
- Acceso a la cuenta de Resend que emite la `RESEND_API_KEY` configurada en Supabase.
- Supabase CLI con sesión iniciada y acceso al proyecto `dglmtxbkfwjchxigmavc`.

## 1. Elegir el dominio de envío

**Propuesta:** un subdominio dedicado solo al envío transaccional, por ejemplo **`envios.kodastudio.com`**, con remitente:

```
Koda Studio <formularios@envios.kodastudio.com>
```

Por qué un subdominio y no el dominio raíz:

- Aísla la reputación: si el formulario recibe abuso, no afecta al correo humano de `hola@kodastudio.com`.
- Evita chocar con registros existentes del dominio raíz (un dominio solo puede tener **un** registro SPF por nombre; si el raíz ya tiene uno de Google Workspace, Zoho o el hosting, no hay que tocarlo).
- Se puede revertir borrando registros del subdominio sin afectar al resto.

El buzón `formularios@…` **no necesita existir**: las respuestas van al cliente gracias a `reply_to`, que la función rellena con el correo que escribió en el formulario.

## 2. Añadir el dominio en Resend

1. Resend › **Domains** › **Add Domain**.
2. Escribir el subdominio (`envios.kodastudio.com`).
3. Elegir la región (dejar la sugerida salvo motivo concreto; no se puede cambiar después sin volver a crear el dominio).
4. Resend muestra una tabla de registros DNS. **Copia los valores exactamente de ahí**: son únicos para cada dominio y esta guía no los reproduce a propósito.

## 3. Publicar los registros DNS

En el panel del proveedor DNS de `kodastudio.com`, crea los registros que muestra Resend. Lo habitual es esto (nombres y valores exactos: los de Resend):

| Registro | Tipo | Para qué sirve |
| --- | --- | --- |
| **DKIM** | `TXT` en un nombre del estilo `<selector>._domainkey.envios` | Publica la clave pública con la que Resend firma cada correo. El receptor comprueba la firma y sabe que el mensaje salió autorizado por el dominio y no se alteró. |
| **SPF** | `TXT` en el subdominio de retorno que indica Resend | Lista qué servidores pueden enviar en nombre de ese dominio. Resend lo coloca en un subdominio de retorno (*return-path*), así que no toca el SPF del dominio raíz. |
| **MX de retorno** | `MX` en ese mismo subdominio de retorno | Recibe los rebotes y quejas para que Resend los procese. **No** cambia dónde se recibe el correo normal de `kodastudio.com`. |

Notas para no equivocarse:

- Muchos paneles DNS añaden el dominio solo: si Resend pide el nombre `resend._domainkey.envios`, en el panel suele escribirse tal cual y no `resend._domainkey.envios.kodastudio.com.kodastudio.com`. Revisa cómo lo muestra tu proveedor.
- Si el DNS está en Cloudflare, los registros `TXT` y `MX` no se pueden "proxificar"; déjalos en modo **solo DNS**.
- Pega los valores sin comillas extra ni espacios al final.
- No crees un segundo registro SPF en un nombre que ya tenga uno: si coincide, se combinan en un solo `TXT`.

### DMARC (recomendado)

Resend no lo exige para verificar, pero sin DMARC algunos proveedores (Gmail, Yahoo, Outlook) tratan peor el correo. DMARC indica al receptor qué hacer si un mensaje falla SPF/DKIM y a dónde enviar informes.

- Tipo `TXT`, nombre `_dmarc` en el dominio raíz (`_dmarc.kodastudio.com`; se aplica también a sus subdominios). Si ya existe, **no lo dupliques**: revisa el que hay.
- Empieza en modo observación y endurece cuando los informes estén limpios. Formato estándar (sustituye el buzón de informes por uno real del equipo):

```
v=DMARC1; p=none; rua=mailto:<buzon-de-informes>
```

- Tras unas semanas sin fallos legítimos, pasar a `p=quarantine` y después, si se quiere, a `p=reject`.

## 4. Verificar en Resend

1. Resend › Domains › el dominio › **Verify DNS Records**.
2. La propagación suele tardar minutos, a veces horas. El estado debe pasar a **Verified** en todos los registros.
3. Comprobación opcional desde la terminal (solo lectura): `dig TXT <nombre-dkim-que-indica-resend>` y `dig MX <subdominio-de-retorno>` deben devolver los valores del panel.

No configures el secreto hasta que el dominio esté **Verified**; si no, cada solicitud responderá 502.

## 5. Poner el secreto en Supabase

```sh
supabase secrets set --project-ref dglmtxbkfwjchxigmavc \
  CONTACT_FROM_EMAIL='Koda Studio <formularios@envios.kodastudio.com>'
supabase secrets list --project-ref dglmtxbkfwjchxigmavc   # muestra el nombre, no el valor
```

- Las comillas simples son necesarias por los `<` `>` y el espacio.
- Formatos válidos: `correo@dominio` o `Nombre <correo@dominio>`, en una sola línea. Cualquier otro formato hace que la función responda 503 `email_configuration` (sin intentar enviar).
- Los secretos se aplican sin redesplegar. Si además se desplegó un cambio de código de la función, hace falta `supabase functions deploy contact --no-verify-jwt`.
- No pongas este valor en el repositorio ni en `supabase/functions/.env` versionado (solo existe `.env.example` con datos ficticios).

## 6. Probar

1. Con `CONTACT_TO_EMAIL` apuntando a un buzón que **no** sea el dueño de la cuenta Resend (es justo el caso que antes fallaba), envía el formulario desde el sitio publicado con datos ficticios reconocibles.
2. Esperado: respuesta 200 con `email_sent: true` y el aviso de éxito en el formulario.
3. En el buzón destino, abrir el correo › "Mostrar original" (Gmail) o equivalente y comprobar `SPF: PASS`, `DKIM: PASS` y, si se configuró, `DMARC: PASS`. El remitente debe ser `formularios@envios.kodastudio.com` y "Responder" debe ir al correo del formulario.
4. En Supabase › Table editor › `kc_contact_requests`, la fila nueva tiene `email_sent_at` relleno y `email_error` vacío.
5. Si falla: mirar Supabase › Edge Functions › `contact` › Logs (`Resend rechazó el correo: <código> …` explica el motivo, p. ej. dominio no verificado) y Resend › Emails / Logs.
6. Borrar las filas de prueba si no se quieren conservar.

## 7. Revertir

- **Volver al remitente de pruebas** (el formulario sigue guardando; el correo solo llega al dueño de Resend):

  ```sh
  supabase secrets unset --project-ref dglmtxbkfwjchxigmavc CONTACT_FROM_EMAIL
  ```

- **Cambiar a otro remitente**: repetir los pasos 2–5 con el nuevo dominio y luego `supabase secrets set` con el nuevo valor.
- **Retirar el dominio**: primero quitar o cambiar el secreto (si no, cada envío dará 502), después borrar el dominio en Resend y por último los registros DKIM, SPF y MX del subdominio en el DNS. Dejar DMARC si protege al dominio raíz.

## Checklist para cerrar la tarea

- [ ] D-03 resuelto: dominio confirmado y responsable del DNS identificado.
- [ ] Dominio de envío añadido en Resend y en estado **Verified**.
- [ ] DMARC publicado (al menos `p=none`).
- [ ] `CONTACT_FROM_EMAIL` definido en Supabase.
- [ ] Prueba real con destino distinto del dueño de Resend: 200, `email_sent: true`, SPF/DKIM PASS.
- [ ] Marcar el pendiente como hecho en `README.md`, `documentacion/backlog.md` y `documentacion/changelog.md`.
