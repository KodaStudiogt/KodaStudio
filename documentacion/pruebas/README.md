# Pruebas de seguridad y en teléfonos

Última ejecución: 12 dic 2026, rama `claude/project-thread-yopwm4` (PR #31).

## Cómo repetirlas

| Prueba | Comando | Dónde |
| --- | --- | --- |
| Cabeceras, CSP y HTML sin código en línea | `python3 -I .github/scripts/revisar_seguridad.py` | Local y en cada PR (workflow «Seguridad») |
| Secretos en el historial | `gitleaks git . --redact` | Local y en cada PR |
| Teléfonos (4 personas) | `node documentacion/pruebas/prueba-moviles.cjs <url> documentacion/pruebas/capturas` | Necesita Playwright; usar la URL de un preview de Vercel (aplica la CSP real) |
| Agentes de IA en teléfonos | Ver «mobile-agent-testers» abajo | Repositorio de testers aparte, en GitHub Actions |

`prueba-moviles.cjs` simula la respuesta del formulario (200 y 429), así que no envía solicitudes reales ni gasta el límite.

## Resultados

### Sitio en 4 teléfonos (Chromium con las cabeceras de `vercel.json`)

| Persona | Teléfono | Ancho | Desborde horizontal | Menú móvil | Objetivos táctiles < 24 px | Honeypot oculto | Errores de CSP |
| --- | --- | --- | --- | --- | --- | --- | --- |
| tomas | iPhone SE | 320 px | 0 | Abre, `aria-expanded` correcto | 0 | Sí | 0 |
| amelia | Pixel 7, modo oscuro | 412 px | 0 | Abre | 0 | Sí | 0 |
| lena | iPhone 15 Pro Max, movimiento reducido | 430 px | 0 | Abre | 0 | Sí | 0 |
| arjun | Galaxy S24, contraste alto | 360 px | 0 | Abre | 0 | Sí | 0 |

En los 4: el formulario vacío marca los 3 campos con `aria-invalid` y lleva el foco al nombre; el límite de envíos (429) muestra su mensaje; el envío correcto muestra la confirmación. Capturas en `capturas/` (`<persona>-inicio`, `-errores`, `-enviado`).

### Edge Function `contact` (local, `deno run`)

| Caso | Esperado | Resultado |
| --- | --- | --- |
| POST sin `Origin` | 403 | 403 |
| `Origin: https://evil.com` | 403 | 403 |
| `Content-Type: text/plain` | 415 | 415 |
| Datos inválidos | 400 con mensaje por campo | 400 con los 3 mensajes |
| Datos válidos con dominio `ñandú.gt` | Pasa la validación | Pasa (llega a Supabase) |

### Preview de Vercel (`kodastudiogt`)

Las 10 cabeceras de seguridad llegan en la respuesta y `/graphify-out/graph.json` responde 404.

## Hallazgos

| # | Hallazgo | Severidad | Estado |
| --- | --- | --- | --- |
| 1 | El honeypot estaba oculto solo a la vista: un lector de pantalla lo anunciaba («No rellenar este campo») y, si la persona lo llenaba, el formulario no hacía nada sin avisar. | Media (accesibilidad) | Corregido: `aria-hidden="true"` en su contenedor |
| 2 | Al marcar errores, el campo con foco queda bajo la barra fija y su etiqueta no se ve (captura `arjun-errores`). | Menor | Pendiente: agregar `scroll-margin-top` a los campos (cambio de CSS de diseño) |
| 3 | La página habla de «usted» y los mensajes del formulario y de la Edge Function de «tú» («Escribe tu nombre…»). | Menor (texto) | Pendiente: decidir un solo trato |
| 4 | Con movimiento reducido, la portada empieza invisible y aparece con un fundido. | Menor | Pendiente de revisar con quien lleva las animaciones |
| 5 | La copia en Cloudflare Workers no aplicaba `vercel.json`: sin CSP y publicando carpetas internas. | Alta | Corregido: `_headers` y `.assetsignore` |

## mobile-agent-testers

Skill instalada en `.claude/skills/mobile-agent-testers/` (de [pierridotite/mobile-agent-testers](https://github.com/pierridotite/mobile-agent-testers), commit `c402b90`, MIT). Sirve para **configurar** testers de IA: un agente de Claude Code por teléfono, en GitHub Actions. No se ejecuta desde este repositorio:

1. Se crea un repositorio de testers aparte a partir de la plantilla (gratis si es público; los informes van cifrados).
2. Una persona del equipo corre `./setup.sh` en su propia terminal: crea la llave de resultados y guarda el token de Claude como secreto. Ese token no se pide por chat.
3. Se copian `agentes-moviles/personas-kodastudio.json` (4 personas de Guatemala, modo web) y `agentes-moviles/brief-kodastudio.md`.
4. Se lanza: `gh workflow run agent-testers.yml -f web_url=<url> -f web_personas=tomas,amelia,lena,arjun -f android_personas=none -f ios_personas=none -f brief=brief-kodastudio.md`
5. `bash scripts/collect.sh <run id>` descifra los informes; los hallazgos se pasan a esta página.

Costo según el autor: entre US$0.15 y US$0.55 por teléfono con el modelo por defecto. El mismo autor recomienda [web-agent-testers](https://github.com/pierridotite/web-agent-testers) para sitios web.
