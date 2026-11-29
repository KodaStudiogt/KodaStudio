# Checklist de publicación y plan de reversión

> Proyecto Vercel `koda-studio` (equipo `thesebast18`), conectado a `KodaStudiogt/KodaStudio`. **Cada push a `main` publica en producción** (<https://koda-studio-ivory.vercel.app>). Las ramas distintas de `main` generan despliegues de vista previa, protegidos con inicio de sesión en Vercel.
> Revisado el 2026-11-29.

## Roles

| Rol | Quién | Responde de |
| --- | --- | --- |
| **D** | Diego | Base técnica, identidad visual, `vercel.json`, `.vercelignore`, aprobación final de la publicación |
| **A** | Segundo socio | Formulario, Edge Function `contact`, secretos de Supabase y Resend, dominio remitente |
| **DevOps** | Agente `devops-despliegue` + D | Checklist, preview, publicación, verificación y reversión |
| **QA** | Agente `qa-accesibilidad` + quien no hizo el cambio | Pruebas en 375/768/1440, teclado, consola |
| **Seguridad** | Agente `seguridad` + D | CSP, encabezados, que no se publique nada interno |

Regla: quien escribe el cambio no es quien lo aprueba. Ningún agente publica: la fusión a `main` la hace una persona (D o A).

## Estado de las ramas (verificado con `git fetch origin` el 2026-11-29)

- `origin/develop` **existe**, pero está **13 commits por detrás de `main` y 0 por delante**. Último commit: `854753a` (CH-010, 2026-11-22).
- `origin/main` va por delante: `7ba2b5a` (PR #29, 2026-11-28). El rediseño CH-011 (PR #27/#28) y graphify (PR #29) entraron **directo a `main`**, sin pasar por `develop`.
- Conclusión: el pendiente del README «fusionar `develop` → `main`» **ya no aplica**; todo lo de `develop` está en `main`. Lo que falta es lo contrario: **nivelar `develop` con `main`** (fast-forward) antes de abrir nuevas ramas desde `develop`.

```sh
# Nivelar develop (fast-forward, sin reescribir historia). Lo hace D o A, por PR main -> develop si se prefiere.
git fetch origin
git switch develop && git merge --ff-only origin/main
git push origin develop
```

---

## 1. Antes de publicar

### Rama y revisión
- [ ] **DevOps:** el cambio viaja en una rama `feature/…`, `fix/…` o `docs/…`, con PR hacia `develop`; luego PR `develop` → `main`. Nada se sube directo a `main`.
- [ ] **DevOps:** `develop` está al día con `main` (`git rev-list --left-right --count origin/main...origin/develop` muestra `0 N`, nunca `M 0` con M > 0 sin explicar).
- [ ] **D/A (revisor cruzado):** PR revisado por la otra persona; archivos compartidos (`index.html`, `css/principal.css`, `js/principal.js`, `js/configuracion/selectores.js`) avisados.
- [ ] **D/A:** contrato intacto: `data-js="…"` de `selectores.js` y `name` del formulario (`client_name`, `client_email`, `selected_services`, `project_message`, `kc_website_hp`).
- [ ] **D:** entrada en `documentacion/changelog.md`.
- [ ] **DevOps:** CI: **no hay CI configurado** (no existe `.github/`). Hasta que exista, la revisión manual de esta lista es la puerta. Comprobación mínima local: `python -m http.server 8000` y consola limpia.
- [ ] **DevOps:** anotar el **despliegue de producción actual** (URL `koda-studio-<hash>-thesebast18.vercel.app` y commit de `main`) antes de fusionar: es el destino de la reversión.

### CSP y encabezados, probados en preview
- [ ] **Seguridad:** abrir la URL de preview de la rama (requiere sesión en Vercel) y en DevTools › Consola confirmar **cero** violaciones de `Content-Security-Policy`.
- [ ] **Seguridad:** sin `<style>`, `<script>` en línea ni atributos `style=""` / `onclick=""` en `index.html` (la CSP no admite `'unsafe-inline'`).
- [ ] **Seguridad:** si cambió el endpoint o se añadió un servicio externo (fuentes, imágenes, analítica), está en la CSP de `vercel.json` (`connect-src`, `font-src`, `img-src`…).
- [ ] **Seguridad:** `curl -sI <url-preview>` (con sesión/bypass) muestra CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `COOP`.
- [ ] **Seguridad:** `.vercelignore` excluye lo interno (ver §5). En el preview, `/graphify-out/graph.html`, `/.claude/settings.json`, `/oficina/` y `/documentacion/` responden 404.

### Variables y secretos (Supabase / Resend)
El sitio no usa variables de entorno de Vercel: el único dato de configuración es `CONTACT_ENDPOINT` en `js/configuracion/selectores.js`. Los secretos viven en Supabase › Edge Functions › Secrets (nunca en el repo).
- [ ] **A:** `RESEND_API_KEY` y `CONTACT_TO_EMAIL` definidos (sin ellos la función responde 503). `CONTACT_TO_EMAIL` es el buzón real, no el de ejemplo (D-03).
- [ ] **A:** `CONTACT_FROM_EMAIL` con dominio verificado en Resend; si no, `onboarding@resend.dev` **solo entrega al dueño de la cuenta Resend**. Dominio y remitente se coordinan con backend (A).
- [ ] **A:** `IP_HASH_SALT` definido con al menos 32 caracteres aleatorios (`openssl rand -hex 32`; sin él la función responde 500 y no guarda nada); `RATE_LIMIT_MAX` revisado.
- [ ] **A:** si la publicación trae un dominio nuevo: añadido a `kc_prodOrigins` o a `ALLOWED_ORIGINS`, y función redesplegada si cambió su código.
- [ ] **A + D:** `CONTACT_ENDPOINT` y `connect-src` de la CSP apuntan al mismo proyecto (`dglmtxbkfwjchxigmavc`).

### Formulario de punta a punta
- [ ] **QA:** validación en cliente: errores de nombre, correo, mensaje y servicios; foco visible; mensajes legibles.
- [ ] **QA/A:** envío real. **Ojo:** la URL de preview **no** está en los orígenes permitidos de la función (solo `koda-studio-ivory.vercel.app`, `kodastudio-web.vercel.app` y localhost), así que en preview el envío falla por CORS. Opciones: probar en local (`localhost:8000`, origen permitido) contra el endpoint real, o añadir temporalmente el origen del preview a `ALLOWED_ORIGINS` y retirarlo después.
- [ ] **A:** la solicitud aparece en `kc_contact_requests` con `email_sent_at` relleno y `email_error` vacío; el correo llega al buzón destino.
- [ ] **QA:** con el endpoint caído o error 4xx/5xx se muestra error, nunca éxito falso.

### Consola y tamaños
- [ ] **QA:** consola sin errores ni avisos nuevos (CSP, 404 de recursos, módulos).
- [ ] **QA:** revisado en **375 px, 768 px y 1440 px**: menú móvil abre y cierra, sin desbordes horizontales, objetivos táctiles cómodos, bandas a sangre.
- [ ] **QA:** navegación solo con teclado y `prefers-reduced-motion: reduce`.

### Plan de reversión definido
- [ ] **DevOps:** apuntado el despliegue de producción anterior (destino del rollback) y quién lo ejecuta (D; A como suplente).
- [ ] **A:** si el cambio también toca la Edge Function o sus secretos, anotada la versión/valores previos: **revertir el sitio en Vercel no revierte Supabase**.

---

## 2. Publicación

1. **D o A** fusiona el PR `develop` → `main` en GitHub (merge commit, sin squash, para poder revertir con un solo `git revert -m 1`).
2. Vercel despliega solo. **DevOps** sigue el despliegue en Vercel › Deployments hasta estado *Ready*.
3. Si la publicación es una versión, **D** crea el tag (`git tag -a v1.0.0 -m "…" && git push origin v1.0.0`, T-46).
4. Si hay cambios en la Edge Function, **A** la despliega en el mismo intervalo (`supabase functions deploy contact --no-verify-jwt`), primero la función si el sitio depende de ella.

## 3. Verificación después de publicar (primeros 15 minutos)

URL: **<https://koda-studio-ivory.vercel.app>** (no `kodastudio-web.vercel.app`, que es el proyecto anterior y ya no se actualiza). Abrir en ventana privada para evitar caché (`css/`, `js/` y `recursos/` tienen `max-age=3600`).

- [ ] **DevOps:** el despliegue *Ready* corresponde al commit fusionado en `main`.
- [ ] **Seguridad:** `curl -sI https://koda-studio-ivory.vercel.app` muestra todos los encabezados; consola sin violaciones de CSP.
- [ ] **Seguridad:** rutas internas devuelven 404: `/graphify-out/graph.html`, `/graphify-out/graph.json`, `/.claude/settings.json`, `/oficina/`, `/documentacion/plan-de-trabajo.md`, `/README.md`, `/supabase/`.
- [ ] **QA:** carga, seis anclas del menú, menú móvil, reveal, píldoras, año del footer; 375/768/1440.
- [ ] **QA + A:** un envío real con datos de prueba identificables; confirmar fila en `kc_contact_requests` con `email_sent_at`, y correo recibido.
- [ ] **D:** anotar en `changelog.md` el despliegue verificado (fecha, commit, URL).

Si cualquier punto crítico falla (sitio roto, formulario sin enviar, CSP bloqueando recursos): **revertir primero, investigar después**.

---

## 4. Reversión

### 4.1 Vercel: volver al despliegue anterior (inmediato, minutos)
Responsable: **D** (suplente **A**). DevOps prepara, una persona ejecuta.

1. Vercel › proyecto `koda-studio` › **Deployments** › despliegue de producción anotado en §1 › menú **⋯** › **Instant Rollback** (o desde la tarjeta de producción, *Rollback*). Por CLI: `vercel rollback <url-del-despliegue-anterior>`.
2. Comprobar en la URL de producción (ventana privada) que volvió la versión anterior.
3. **Importante:** tras un *Instant Rollback*, Vercel deja de asignar el dominio de producción a los nuevos pushes a `main` hasta que se deshace el rollback (*Undo Rollback*) o se promueve un despliegue. Cuando la corrección esté en `main`, promoverla de forma explícita.
4. Recordar la caché de 1 h en `css/`, `js/`, `recursos/`: algunos navegadores pueden mezclar versiones hasta que expire.

### 4.2 Git: revertir en `main` (definitivo, por PR)
Responsable: quien hizo el cambio prepara el PR; la otra persona lo aprueba.

```sh
git fetch origin
git switch -c fix/revertir-<tema> origin/main
git revert -m 1 <sha-del-merge-a-main>   # o: git revert <sha> si fue un commit simple
git push -u origin fix/revertir-<tema>
gh pr create --base main --title "revert: <tema>" --body "Motivo, despliegue afectado y verificación"
```

- **Nunca** `git push --force` ni `git reset` sobre `main` o `develop` (DD-14: no se reescribe historia).
- Tras fusionar el revert, llevarlo también a `develop` (`git merge --ff-only origin/main` o PR `main` → `develop`).
- Para reintroducir el cambio más adelante hay que **revertir el revert**, no volver a fusionar la rama original.

### 4.3 Supabase / Resend
Responsable: **A**. Revertir el sitio no toca la función ni los secretos: si el fallo viene de ahí, redesplegar la versión anterior de `supabase/functions/contact` (`git checkout <sha> -- supabase/functions/contact` en una rama y `supabase functions deploy contact --no-verify-jwt`) o restaurar el secreto previo. Las solicitudes no se pierden: quedan en `kc_contact_requests` aunque falle el correo.

---

## 5. `.vercelignore`: qué se publica

Se publica (necesario para el sitio): `index.html`, `css/`, `js/`, `recursos/`, `vercel.json` (solo configuración). Ninguno está excluido: verificado que `index.html` solo referencia `css/principal.css`, `js/principal.js` y `recursos/imagenes/logo/…`, y que todos los `@import` y `import` apuntan dentro de `css/` y `js/`.

Se excluye (interno): `supabase/`, `base-de-datos/`, `documentacion/`, `*.md`, `.gitattributes`, `.gitignore`, `oficina/`, `.claude/`, `graphify-out/`.

Pendientes menores: `.graphifyignore` no está excluido (se publicaría en `/.graphifyignore`); `recursos/imagenes/logo/Logo-KodaStudio.jpeg` (118 KB) se publica sin usarse en `index.html`.
