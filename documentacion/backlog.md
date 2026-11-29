# Backlog — Landing Page Koda Studio

> Cada fila es una tarea cerrable. **Estimación en jornadas de trabajo efectivo** (1 j ≈ 6–8 h de foco).
>
> **Estado:** ✅ Hecho · 🟡 Base lista (funciona y cumple el contrato, falta acabado fino) · ⚪ Pendiente · ⛔ Bloqueado por decisión
>
> **Última actualización:** 2026-11-29 · **Corte:** CH-015 (ver [`changelog.md`](./changelog.md))

---

## Sprint 0 — Contrato y arranque

| ID | Tarea | Dueño | Est. | Estado | Criterio de aceptación |
| --- | --- | --- | --- | --- | --- |
| T-01 | Repositorio, ramas `main`/`develop` y remoto | D | 0,25 | ✅ | Remoto activo y `develop` publicado |
| T-02 | Alinear el contrato: `index.html`, `variables.css`, `selectores.js`, `principal.js` | Ambos | 0,25 | ✅ | Un solo contrato de nombres, sin selectores por clase visual |
| T-03 | Cerrar decisiones D-01 a D-08 | Ambos | 0,5 | ⚪ | Cada decisión con estado y responsable |
| T-04 | Activos de marca: logo SVG, favicon, imágenes | Ambos | 0,25 | ⚪ | Archivos en `recursos/` o sustituto temporal acordado |
| T-05 | Verificar el esqueleto con servidor local | Ambos | 0,1 | ✅ | Consola limpia, año del footer correcto, 6 anclas presentes |

---

## Sprint 1 — Identidad visual y acabado

*Ramas: `feature/header-hero` (D) · `feature/services-polish` (A).*

| ID | Tarea | Dueño | Est. | Estado | Criterio de aceptación |
| --- | --- | --- | --- | --- | --- |
| T-10 | `tipografia.css`: escala tipográfica y estilos base | D | 0,25 | 🟡 | Todos los títulos usan `--font-heading`; falta aplicar D-07 |
| T-11 | `encabezado.css`: barra oscura alineada con la retícula del Hero | D | — | ✅ | Marca y enlaces alineados con el contenido del Hero en 375 / 768 / 1440 px, enlaces con objetivo táctil ≥ 44 px y menú móvil a pantalla completa sin solaparse con la barra (CH-015). El criterio anterior (grid de 3 columnas con marca centrada y sticky translúcido) dejó de aplicar con el rediseño CH-011 y DR-06: el header ya no lleva `backdrop-filter` |
| T-12 | Medallón táctil + isotipo vectorial (SVG) | D | 0,25 | 🟡 | Monograma real integrado desde el JPEG; falta la versión SVG para nitidez total (D-05) |
| T-13 | `navegacion.vista.js`: toggle, `aria-expanded`, cierre al navegar, Escape | D | — | ✅ | También cierra al pasar a escritorio |
| T-14 | Hero: acabado editorial y textura de papel | D | — | ✅ | Textura de papel con CSS y SVG propio en `recursos/imagenes/fondos/textura-papel.svg`, servido desde el mismo origen y compatible con la CSP (CH-015) |
| T-15 | `tarjetas.css`: `.editorial-card` y elevación al hover | A | — | ✅ | `translateY(-6px)` y sombra elevada con tokens |
| T-16 | `#servicios`: contenido de las 4 tarjetas | A | — | ✅ | Texto completo de spec §2.D |
| T-17 | Grid de servicios 2×2 → 1 columna + numeración 01–04 | A | — | ✅ | Correcto en 375 / 768 / 1440 px |
| T-18 | `selector-servicios.css`: píldoras y estado `.is-selected` | A | — | ✅ | Se distingue sin depender solo del color (✓) |

---

## Sprint 2 — Esencia y contacto

*Ramas: `feature/essence-polish` (D) · `feature/contact-form-ui` (A).*

| ID | Tarea | Dueño | Est. | Estado | Criterio de aceptación |
| --- | --- | --- | --- | --- | --- |
| T-20 | `#esencia`: fondo `linen-dark` y grid 12 columnas (historia 4/8) | D | — | ✅ | Proporciones sostenidas en tablet y móvil |
| T-21 | Misión y Visión con etiqueta, cita y pie numerado | D | — | ✅ | Contenido literal de spec §2.C |
| T-22 | `pie-de-pagina.css` + `pie-de-pagina.vista.js` con año dinámico | D | 0,5 | 🟡 | Falta pulido de la fila superior y del isotipo |
| T-23 | `#contacto`: layout 5/7 sobre `--color-plum` | A | 0,5 | 🟡 | Falta revisar contraste real de textos secundarios |
| T-24 | `formularios.css`: inputs, foco, `.has-error`, confirmación | A | — | ✅ | Borde de campos 3,67:1, placeholder 5,6:1 y foco 11,4:1 sobre fondo claro, con tokens `--line-control-on-light`, `--ink-placeholder` y `--focus-on-light`; foco sin sombra (CH-015). El foco bronze sobre la tarjeta queda en T-61 |
| T-25 | Formulario HTML accesible con contrato de `name`/`id` | A | — | ✅ | Honeypot presente y `aria-describedby` en cada campo |
| T-26 | `selector-servicios.controlador.js`: `Set()`, `aria-pressed`, input hidden | A | — | ✅ | Quitar una píldora actualiza `selected_services` |

---

## Sprint 3 — Envío real

*Ramas: A trabajó directo en `develop` (ver nota de proceso al final) · `fix/reveal-tuning` (D).*

| ID | Tarea | Dueño | Est. | Estado | Criterio de aceptación |
| --- | --- | --- | --- | --- | --- |
| T-30 | `revelado.vista.js` con `IntersectionObserver` (0.12) y `.is-visible` | D | — | ✅ | Aparece una sola vez; sin soporte, el contenido se ve |
| T-31 | `adaptable.css`: breakpoints de tablet y móvil | D | — | ✅ | Sin scroll horizontal en 320 px |
| T-32 | `botones.css`: primario, secundario, hover, foco, disabled | D | 0,25 | 🟡 | Revisar el botón sobre fondo plum |
| T-33 | Validación inline con `validacion.js` y mensajes por campo | A | — | ✅ | Campo vacío, correo inválido y texto corto señalados |
| T-34 | Endpoint de recepción + `fetch` + honeypot + error de red | A | 1,25 | ✅ | Verificado contra el endpoint desplegado: preflight 204, `{ok:true}` con filas persistidas y 400 con errores por campo |
| T-35 | Confirmación con nombre y servicios + reinicio del formulario | A | 0,5 | ✅ | Solo aparece con `{ok:true}`; oculta el formulario y el reinicio limpia píldoras y errores |
| T-50 | Esquema portable PostgreSQL (clientes, servicios, solicitudes, proyectos y tablas puente) | A | — | ✅ | Migraciones aplicadas y modelo documentado en `base-de-datos/README.md` |
| T-51 | Edge Function `contact`: validación de servidor, honeypot, CORS, límite por IP y correo con Resend | A | — | ✅ | 400 por campo, 429 al exceder el límite y fallo de correo registrado sin perder la solicitud |
| T-52 | Seguridad de datos: RLS sin políticas públicas y RPC reservado al rol de servicio | A | — | ✅ | Migración de seguridad separada del esquema central |

**Estado actual del formulario:** envío real funcionando. `formulario-contacto.controlador.js` hace `fetch` a la Edge Function con timeout de 12 s, estado "Enviando…" con `aria-busy`, errores por campo tomados del 400 del servidor, mensaje propio para 429 y reintento ante fallo de red. La confirmación solo aparece con `{ok:true}`.

**Estado 2026-11-22 (CH-009):** proyecto Supabase de Diego (`dglmtxbkfwjchxigmavc`) con `RESEND_API_KEY` y `CONTACT_TO_EMAIL` configurados; prueba real con 200 y `email_sent: true`. **Pendiente:** verificación del dominio remitente en Resend (T-44), publicar `develop` → `main` y QA en el sitio publicado.

**Estado 2026-11-29 (CH-015):** la función valida el formato de `CONTACT_FROM_EMAIL` (503 de configuración si es inválido); falta desplegarla. Ya no se publica `develop` → `main` (`develop` va 13 commits por detrás): la publicación pasa por los PRs de cierre a `main` (T-46). Hallazgos del formulario y de la función en T-61, T-64, T-65 y T-67 a T-72.

---

## Sprint 4 — QA y publicación

| ID | Tarea | Dueño | Est. | Estado | Criterio de aceptación |
| --- | --- | --- | --- | --- | --- |
| T-40 | Auditoría de accesibilidad: teclado, contraste, landmarks | Ambos | 0,75 | ⚪ | Recorrido completo con Tab sin trampas de foco |
| T-41 | Matriz de pruebas 375/768/1440 en Chrome, Firefox y Safari | Ambos | 0,75 | ⚪ | Sin defectos bloqueantes |
| T-42 | Rendimiento: fuentes, imágenes, Lighthouse ≥ 90 | D | 0,5 | ⚪ | Informe guardado en `documentacion/` |
| T-43 | SEO: `title`, `description`, Open Graph, favicon | D | 0,5 | ⚪ | Vista previa correcta al compartir |
| T-44 | Deploy, dominio, HTTPS y buzón del correo | A | 0,75 | ⛔ | URL pública con candado y correo que responde. Código listo (validación de `CONTACT_FROM_EMAIL`); bloqueado por D-03 (dominio, DNS y Resend). Pasos en [`resend-dominio-remitente.md`](./resend-dominio-remitente.md) |
| T-45 | Aviso de privacidad en el footer (si D-04 lo exige) | A | 0,25 | 🟡 | Enlace visible y texto aprobado. Borrador en [`aviso-de-privacidad.md`](./aviso-de-privacidad.md); faltan los datos legales del responsable y la revisión legal |
| T-46 | PRs de cierre a `main` + tag `v1.0.0` | Ambos | 0,25 | ⚪ | Ramas pendientes (`claude/bold-johnson-sot94j`, `claude/peaceful-rubin-ba7pdv`) fusionadas a `main` por PR aprobado, [`checklist-publicacion.md`](./checklist-publicacion.md) completo y tag `v1.0.0`. Ya no se fusiona `develop` → `main`: `develop` está 13 commits por detrás de `main` y se nivela con fast-forward |

---

## Corte CH-015 — Hallazgos de QA y seguridad

*Detectados el 2026-11-29 por los agentes de QA y seguridad sobre la rama `claude/peaceful-rubin-ba7pdv`. Detalle en [`changelog.md`](./changelog.md) (CH-015).*

| ID | Tarea | Dueño | Est. | Estado | Criterio de aceptación |
| --- | --- | --- | --- | --- | --- |
| T-60 | QA F1: etiquetas bronze sobre bandas claras a 3,3–3,8:1 | D | 0,1 | 🟡 | Etiquetas ≥ 4,5:1 sobre `band--light` y `band--light-alt`. Lo resuelve `6c12561` (rama `claude/bold-johnson-sot94j`, CH-013) al fusionarse; comprobar después |
| T-61 | QA F2: anillo de foco bronze a 2,85:1 sobre la tarjeta del formulario | A | 0,1 | 🟡 | Foco ≥ 3:1 sobre la tarjeta. Lo resuelve `6c12561` al fusionarse; comprobar después |
| T-62 | QA F3: menú móvil modal | D | 0,5 | ⚪ | Con el menú abierto, el foco no sale del menú y el fondo no se desplaza; Escape lo cierra y devuelve el foco al botón |
| T-63 | QA F4: cierre del menú a 768 px al ensanchar | D | 0,1 | ⚪ | El CSS (`max-width: 48rem`) y el JS (`min-width: 48rem`) usan el mismo corte; a 768 px el menú se cierra al ensanchar |
| T-64 | QA F5: foco tras enviar o restablecer el formulario | A | 0,25 | ⚪ | Tras enviar, el foco va a la caja de estado; tras restablecer, al primer campo |
| T-65 | QA F6: «Enviar otra solicitud» solo tras un envío correcto | A | 0,25 | ⚪ | Si hay error, la caja de estado no ofrece esa acción y los datos escritos se conservan |
| T-66 | Seguridad I-1: `.vercelignore` de `main` no excluye `.claude/` ni `graphify-out/` | D | 0,1 | ⚪ | Producción responde 404 en `/.claude/` y `/graphify-out/`. Esta rama ya los excluye; se cierra al fusionarla y comprobarlo en producción |
| T-67 | Seguridad I-2: sal de IP vacía si falta `IP_HASH_SALT` | A | 0,1 | ⚪ | La función falla con error de configuración si el secreto falta, en lugar de usar `""` |
| T-68 | Seguridad I-3: plazo de borrado de `ip_hash` y `user_agent` | A | 0,5 | ⚪ | Plazo definido, documentado en el aviso de privacidad y aplicado (vaciado o borrado programado) |
| T-69 | Seguridad I-4: límite de envíos eludible con `X-Forwarded-For` | A | 0,25 | ⚪ | Verificar si el hallazgo es real (aún sin verificar). Si lo es, el límite usa una IP que el cliente no puede falsear |
| T-70 | Seguridad I-5: el upsert por correo sobrescribe `full_name` | A | 0,25 | ⚪ | Un envío con el correo de otra persona no cambia el nombre guardado del cliente |
| T-71 | Seguridad I-6: el formulario no enlaza el aviso de privacidad | A | 0,1 | ⛔ | Enlace junto al botón de envío. Depende de T-45 (aviso aprobado) |
| T-72 | Seguridad: 11 hallazgos menores | A | 0,5 | ⚪ | Cada uno resuelto o descartado con motivo. Entre ellos: logs de la función con posibles datos personales y orígenes `localhost` fijos en la lista de producción |

**Bloqueos humanos de este corte:** D-03 (dominio, DNS y cuenta de Resend), datos legales del responsable para el aviso (D-04), logo SVG y favicon (D-05) y aprobación de los PRs de cierre a `main`.

---

## Vista por persona

### Pendientes de D

| ID | Tarea | Est. | Depende de |
| --- | --- | --- | --- |
| T-03 | Cerrar decisiones D-01 a D-08 | 0,25 | Acuerdo con A |
| T-04 | Activos de marca | 0,25 | D-05 |
| T-10 | Aplicar escala tipográfica (D-07) | 0,25 | D-07 |
| T-12 | Isotipo SVG definitivo | 1,0 | D-05 |
| T-22 | Pulido del footer | 0,5 | — |
| T-32 | Botón sobre fondo plum | 0,25 | — |
| T-40 | Auditoría de accesibilidad | 0,75 | — |
| T-41 | Matriz de pruebas | 0,75 | — |
| T-42 | Rendimiento y Lighthouse | 0,5 | T-41 |
| T-43 | SEO y metadatos | 0,5 | T-41 |
| T-46 | PRs de cierre a `main` y tag | 0,25 | T-44, aprobación de los PRs |
| T-60 | Etiquetas bronze a AA (comprobar tras fusionar) | 0,1 | Fusión de `claude/bold-johnson-sot94j` |
| T-62 | Menú móvil modal | 0,5 | — |
| T-63 | Corte de 48rem igual en CSS y JS | 0,1 | — |
| T-66 | `.vercelignore` en `main` | 0,1 | Fusión de esta rama |

### Pendientes de A

| ID | Tarea | Est. | Depende de |
| --- | --- | --- | --- |
| T-03 | Cerrar decisiones D-01 a D-08 | 0,25 | Acuerdo con D |
| T-04 | Activos de marca | 0,25 | D-05 |
| T-23 | Contraste de `#contacto` | 0,5 | — |
| T-40 | Auditoría de accesibilidad | 0,75 | — |
| T-41 | Matriz de pruebas | 0,75 | — |
| T-44 | Deploy, dominio y correo | 0,75 | D-01, D-03 |
| T-45 | Aviso de privacidad (cerrar el borrador) | 0,25 | D-04, datos legales |
| T-46 | PRs de cierre a `main` y tag | 0,25 | T-44, aprobación de los PRs |
| T-61 | Foco del formulario a AA (comprobar tras fusionar) | 0,1 | Fusión de `claude/bold-johnson-sot94j` |
| T-64 | Foco tras enviar o restablecer | 0,25 | — |
| T-65 | «Enviar otra solicitud» solo en éxito | 0,25 | — |
| T-67 | Exigir `IP_HASH_SALT` | 0,1 | — |
| T-68 | Plazo de borrado de `ip_hash` y `user_agent` | 0,5 | D-04 |
| T-69 | Verificar y cerrar el bypass por `X-Forwarded-For` | 0,25 | — |
| T-70 | Upsert sin sobrescribir `full_name` | 0,25 | — |
| T-71 | Enlace al aviso en el formulario | 0,1 | T-45 |
| T-72 | Hallazgos menores de seguridad | 0,5 | — |

---

## Mapeo ramas → User Histories

| Orden | Rama | Tipo | User History |
| --- | --- | --- | --- |
| 1 | `feature/base-structure` | Funcionalidad | [US-01](https://github.com/KodaStudiogt/KodaStudio/issues/2) |
| 2 | `design/design-system` | Diseño | [US-01](https://github.com/KodaStudiogt/KodaStudio/issues/2) |
| 3 | `feature/navbar` | Funcionalidad | [US-02](https://github.com/KodaStudiogt/KodaStudio/issues/3) |
| 4 | `design/homepage` | Diseño | [US-02](https://github.com/KodaStudiogt/KodaStudio/issues/3) |
| 5 | `feature/contact-form` | Funcionalidad | [US-03](https://github.com/KodaStudiogt/KodaStudio/issues/4) |
| 6 | `design/responsive` | Diseño | [US-02](https://github.com/KodaStudiogt/KodaStudio/issues/3) |
| 7 | `feature/footer` | Funcionalidad | [US-02](https://github.com/KodaStudiogt/KodaStudio/issues/3) |
| 8 | `documentacion/work-plan` | Documentación | [US-04](https://github.com/KodaStudiogt/KodaStudio/issues/5) |

---

## Resumen

| Sprint | Restante D | Restante A |
| --- | --- | --- |
| S0 | 0,5 | 0,5 |
| S1 | 1,25 | 0 |
| S2 | 0,5 | 0,5 |
| S3 | 0,25 | — |
| S4 | 2,75 | 2,75 |
| Corte CH-015 | 0,8 | 2,3 |
| **Total** | **≈ 6,05** | **≈ 6,05** |

Si el calendario aprieta, el recorte recomendado es T-12 (el logo raster ya funciona), T-43 y T-45.

---

## Nota de proceso

A subió el backend en cinco commits directos a `develop` (`a3701b9`…`97e0600`), sin rama ni PR, e incluyó `js/configuracion/selectores.js`, que el estándar §6.3 marca como compartido. No generó conflicto porque D no lo estaba tocando, pero conviene volver a la regla: una rama por tarea y PR hacia `develop`.
