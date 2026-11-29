# Aviso de privacidad (borrador)

> **BORRADOR. NO PUBLICAR TODAVÍA.**
> Este texto lo debe revisar una persona del estudio, idealmente con asesoría legal, antes de publicarse.
> Todo lo marcado `[POR DEFINIR: …]` es información que solo el estudio puede dar o decidir.
> Las notas de revisión (bloques que empiezan con «Nota para revisión») explican de dónde sale cada afirmación y se eliminan en la versión pública.
>
> Fuentes técnicas revisadas: formulario de `index.html`, `js/configuracion/selectores.js`, `js/modelos/solicitud-contacto.js`, `supabase/functions/contact/index.ts`, `supabase/migrations/20261120000000_core_schema.sql`, `supabase/migrations/20261120000100_supabase_security.sql`, `base-de-datos/README.md` y `vercel.json`.

Última actualización: [POR DEFINIR: fecha de publicación]

## 1. Quién es responsable de sus datos

El responsable del tratamiento de los datos personales que se recogen en este sitio es:

- **Razón social:** [POR DEFINIR: razón social o nombre del titular]
- **Nombre comercial:** Koda Studio
- **NIT:** [POR DEFINIR: NIT]
- **Domicilio:** [POR DEFINIR: dirección fiscal en Guatemala]
- **Correo para temas de privacidad:** [POR DEFINIR: correo de contacto de privacidad]

> Nota para revisión: la página muestra `hola@kodastudio.com` como correo general. Confirmar si ese es también el correo de privacidad y si el dominio correcto es `.com` o `.gt`.

## 2. Qué datos recogemos

Solo recogemos datos cuando usted envía el formulario de contacto. Los datos son:

| Dato | Obligatorio | Para qué lo usamos |
| --- | --- | --- |
| Nombre completo | Sí | Saber con quién hablamos. |
| Correo electrónico | Sí | Responderle. |
| Soluciones de interés (Desarrollo Web, Automatización, Sistemas de Ventas, Ecosistema Integral) | No | Preparar la primera conversación. |
| Descripción del proyecto (texto libre) | Sí | Entender lo que necesita. |

Además, al enviar el formulario se registran de forma automática:

- **Huella cifrada de su dirección IP.** No guardamos la IP tal cual: guardamos un resumen (hash SHA-256 con un valor secreto). Sirve para limitar el número de envíos y frenar el spam.
- **Identificador del navegador (user agent).** Es el texto que su navegador envía en cada visita e indica tipo de navegador y sistema operativo.
- **Fecha y hora del envío**, y si el aviso por correo al equipo se entregó o falló.

Le pedimos que **no incluya en la descripción del proyecto datos sensibles** (salud, datos financieros, contraseñas) ni datos de otras personas que no hayan autorizado compartirlos.

No usamos cookies propias, herramientas de analítica ni publicidad en este sitio.

> Nota para revisión: confirmado en el código a la fecha de este borrador. No hay analítica, cookies, `localStorage` ni píxeles. Si se añade alguno (por ejemplo, Vercel Analytics), este aviso debe actualizarse.
>
> El formulario incluye un campo oculto anti-spam (`kc_website_hp`). Si llega con contenido, el envío se descarta sin guardarse.
>
> La tabla `kc_clients` tiene columnas `company` y `phone` que el formulario **no** pide hoy. No se mencionan en el aviso. Si se empiezan a usar, hay que añadirlas.

## 3. Para qué usamos sus datos

1. **Responder su solicitud** y coordinar la primera sesión.
2. **Dar seguimiento comercial** a su solicitud (por ejemplo, marcar si ya le contactamos o si se convirtió en un proyecto).
3. **Proteger el formulario** contra abuso y spam, mediante la huella cifrada de su IP.

No vendemos sus datos, no los cedemos a terceros para publicidad y no le enviaremos boletines ni promociones sin pedirle permiso antes.

> Nota para revisión: el esquema registra un estado comercial por solicitud (`new`, `contacted`, `qualified`, `won`, `lost`, `spam`) y permite vincular una solicitud a un proyecto (`kc_projects`). Por eso se incluye la finalidad 2. Si el estudio planea enviar newsletters o marketing, eso necesita un consentimiento aparte que hoy no existe.

## 4. Con qué base los tratamos

Tratamos sus datos porque **usted nos los envía voluntariamente para que le contactemos**. Al enviar el formulario, acepta que los usemos para las finalidades de este aviso.

La protección contra spam se basa en nuestro interés en mantener el servicio disponible y seguro.

Puede retirar su consentimiento en cualquier momento escribiendo al correo de privacidad (sección 8).

> Nota para revisión (asesoría legal):
> - Guatemala no tiene, a la fecha de este borrador, una ley general de protección de datos personales. Confirmar con asesoría el marco aplicable (Constitución, normativa sectorial, Ley de Acceso a la Información Pública si aplica) y si conviene mencionarlo de forma expresa.
> - Si el estudio recibe contactos de la Unión Europea, México u otros países con ley de datos, valorar si esas normas aplican y si hay que nombrar bases jurídicas específicas.
> - **Hoy el formulario no muestra enlace a este aviso ni casilla de aceptación.** El consentimiento descrito arriba solo es defendible si el aviso se enlaza junto al botón «Solicitar llamada» antes del envío. Ver «Puntos problemáticos».

## 5. Quién más trata sus datos (encargados)

Usamos estos proveedores para operar el sitio. Solo tratan sus datos para prestarnos el servicio:

| Proveedor | Qué hace | Qué datos recibe |
| --- | --- | --- |
| **Supabase** | Base de datos y función que procesa el formulario. | Todos los datos del formulario, la huella cifrada de IP, el user agent y las fechas. También recibe su IP real en la conexión, porque la procesa para calcular la huella. |
| **Resend** | Envía al equipo de Koda Studio un correo con su solicitud. | Nombre, correo, soluciones elegidas y descripción del proyecto. |
| **Vercel** | Aloja y sirve el sitio web. | Datos técnicos de la visita (IP, navegador, página solicitada) en sus registros de servidor. |
| **Google Fonts** | Sirve las tipografías del sitio. | Su IP y datos técnicos del navegador al cargar la página. |
| [POR DEFINIR: proveedor del buzón que recibe las solicitudes, p. ej. Google Workspace o Microsoft 365] | Buzón de correo del equipo. | Copia del correo con su solicitud. |

Estos proveedores pueden tener servidores fuera de Guatemala, por ejemplo en Estados Unidos. Al enviar el formulario, sus datos pueden transferirse a esos países.

> Nota para revisión:
> - Google Fonts no estaba en la lista inicial de encargados, pero `index.html` carga las fuentes desde `fonts.googleapis.com` y `fonts.gstatic.com`. Alternativa: alojar las fuentes en el propio sitio y quitar esta fila (requiere ajustar la CSP de `vercel.json`).
> - Confirmar la región del proyecto Supabase: [POR DEFINIR: región de Supabase].
> - Confirmar que existen o se aceptaron los acuerdos de tratamiento de datos (DPA) de Supabase, Resend y Vercel: [POR DEFINIR: estado de los DPA].
> - El destinatario del correo se configura con el secreto `CONTACT_TO_EMAIL`. El buzón final también guarda los datos y no depende del código.

## 6. Cuánto tiempo guardamos sus datos

- **Solicitudes que no se convierten en proyecto:** [POR DEFINIR: plazo, p. ej. 12 o 24 meses desde el último contacto]. Pasado ese plazo, las borramos.
- **Solicitudes que se convierten en proyecto:** mientras dure la relación comercial y después durante el plazo que exijan las obligaciones legales, fiscales o contractuales: [POR DEFINIR: plazo].
- **Huella cifrada de IP y user agent:** [POR DEFINIR: plazo; se recomienda uno corto, ver «Puntos problemáticos»].
- **Solicitudes marcadas como spam:** [POR DEFINIR: plazo].
- **Copias de correo** en el buzón del equipo y en los registros de Resend: [POR DEFINIR: plazo y política de limpieza].

> Nota para revisión: hoy **no existe ningún borrado automático** en la base de datos. Lo que se publique aquí debe respaldarse con un proceso real, manual o programado.

## 7. Sus derechos

Usted puede pedirnos:

- **Acceso:** saber qué datos suyos tenemos.
- **Rectificación:** corregir datos incorrectos o incompletos.
- **Supresión:** que borremos sus datos.
- **Oposición o retiro del consentimiento:** que dejemos de usarlos.

## 8. Cómo ejercer sus derechos

Escríbanos a [POR DEFINIR: correo de contacto de privacidad] con el asunto «Privacidad» e indique:

1. Su nombre.
2. El correo con el que envió el formulario.
3. Qué derecho quiere ejercer.

Para proteger sus datos, le responderemos al mismo correo con el que envió la solicitud. Si es necesario, le pediremos confirmar que es el titular.

Responderemos en un plazo máximo de [POR DEFINIR: plazo de respuesta, p. ej. 10 o 30 días hábiles].

> Nota para revisión: la verificación por correo importa porque el formulario no confirma que el correo pertenezca a quien lo escribe.

## 9. Seguridad

- La conexión con el sitio y con el formulario está cifrada (HTTPS).
- La base de datos no es accesible desde el navegador: solo la función del servidor puede escribir en ella.
- No guardamos su IP en claro.
- El acceso a los datos se limita al equipo de Koda Studio que atiende las solicitudes.

> Nota para revisión: los tres primeros puntos están respaldados por la configuración (HSTS y CSP en `vercel.json`; RLS activo sin políticas públicas y funciones solo para `service_role` en la migración de seguridad; hash con sal en la Edge Function). Confirmar el último punto: [POR DEFINIR: quién tiene acceso al panel de Supabase y al buzón].

## 10. Menores de edad

Este sitio está dirigido a empresas y profesionales. No recogemos a sabiendas datos de menores de edad.

> Nota para revisión: confirmar si se quiere mantener esta sección.

## 11. Cambios a este aviso

Podemos actualizar este aviso cuando cambie la forma en que tratamos los datos, por ejemplo si añadimos un proveedor o un nuevo campo al formulario. La versión vigente siempre estará en esta página, con su fecha de última actualización. Si el cambio es importante, lo indicaremos de forma visible en el sitio.

---

## Puntos problemáticos detectados (no publicar; para el equipo)

1. **El formulario no informa ni pide consentimiento.** No hay enlace al aviso ni texto junto al botón de envío. Sin eso, la base «usted acepta al enviar» es débil.
2. **Sin plazos ni borrado.** Nada se elimina: ni solicitudes, ni spam, ni `ip_hash`, ni `user_agent`.
3. **La huella de IP se guarda para siempre, pero solo se usa 10 minutos.** `kc_count_recent_requests` solo mira una ventana de 10 minutos, y aun así la huella sigue en cada fila de `kc_contact_requests`. Además, si el secreto `IP_HASH_SALT` no está configurado, el código usa una cadena vacía (`?? ""`). En ese caso, el hash de una IPv4 se revierte por fuerza bruta en poco tiempo. Recomendación: exigir el secreto (fallar si falta) y vaciar `ip_hash` pasado un plazo corto.
4. **El user agent no tiene ningún uso.** Se guarda pero ningún código lo lee. Por minimización, conviene dejar de guardarlo o justificar para qué sirve.
5. **Cualquiera puede cambiar el nombre asociado a un correo.** `kc_submit_contact_request` hace *upsert* por correo: si alguien envía el formulario con el correo de otra persona, el `full_name` guardado de ese cliente se sobrescribe. Tampoco se verifica que el correo pertenezca a quien lo escribe. Esto afecta la exactitud de los datos y la atención de derechos.
6. **El texto libre puede traer datos sensibles o de terceros.** Ese texto viaja en claro por correo (Resend y el buzón del equipo) y se guarda sin límite de tiempo.
7. **Google Fonts no estaba previsto como tercero.** Recibe la IP de todos los visitantes, no solo de quienes envían el formulario. Alojar las fuentes localmente eliminaría ese tratamiento.
8. **Remitente de pruebas de Resend.** Si falta `CONTACT_FROM_EMAIL`, se usa `onboarding@resend.dev`. Para producción conviene un dominio propio verificado.
9. **Registros de errores.** La Edge Function escribe en los logs de Supabase los errores de la base y de Resend (`console.error`). Hay que revisar que esos mensajes no incluyan datos del formulario y fijar cuánto se conservan esos logs.
10. **Incoherencias que revisar.** El sitio muestra `hola@kodastudio.com` (dominio `.com`), mientras el repositorio apunta a `.gt`. Además, `kc_projects.currency` tiene `MXN` por defecto, aunque el estudio está en Guatemala (GTQ). Esto no afecta al aviso, pero conviene confirmar en qué jurisdicción opera el estudio.
