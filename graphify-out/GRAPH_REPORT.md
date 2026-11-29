# Graph Report - KodaStudio  (2026-11-29)

## Corpus Check
- 77 files · ~50,935 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 10 file(s) not represented in the graph (top: (none) 8, .toml 1, .example 1)

## Summary
- 488 nodes · 738 edges · 44 communities (24 shown, 20 thin omitted)
- Extraction: 89% EXTRACTED · 11% INFERRED · 0% AMBIGUOUS · INFERRED: 80 edges (avg confidence: 0.87)
- Token cost: 634,000 input · 0 output

## Graph Freshness
- Built from commit: `eaaa567f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Landing page Koda Studio (index.html)
- Controladores y selectores JS
- Bitácora de cambios — Koda Studio
- Arquitectura MVC y flujo Git
- escena.js
- Identidad visual y secciones
- Rediseño CH-011 (DR-xx)
- Guía de estilo Shelby
- Esquema SQL core
- Checklist de publicación y plan de reversión
- Edge Function contact (código)
- Configuración Vercel
- Logotipo Koda Studio
- Sprint 4 QA y publicación
- Reglas graphify
- Documentación del proyecto
- Criterios de aceptación
- Backlog del proyecto
- Git flow
- oficina/js/principal.js
- D-02 Recepción del formulario
- Plan de trabajo — Landing Koda Studio
- Decisiones de D (registro)
- Oficina de agentes
- Sección #proyectos
- Aviso de privacidad (borrador)
- Dominio remitente verificado en Resend (`CONTACT_FROM_EMAIL`)
- DR-09 No tocar JavaScript ni contratos data-js / name
- Bitácora de cambios — Koda Studio
- crearVistaFormularioContacto

## God Nodes (most connected - your core abstractions)
1. `Decisiones de D (registro)` - 19 edges
2. `crearEscena()` - 16 edges
3. `D-02 Recepción del formulario` - 15 edges
4. `Landing page Koda Studio (index.html)` - 14 edges
5. `Bitácora de cambios — Koda Studio` - 14 edges
6. `Mandatory anti-conflict standard (D & A)` - 14 edges
7. `Decisiones del rediseño CH-011` - 14 edges
8. `Aviso de privacidad (borrador)` - 13 edges
9. `kc_contact_requests` - 12 edges
10. `crearVistaFormularioContacto()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `Work rules (7 rules)` --semantically_similar_to--> `Pre-commit checklist`  [INFERRED] [semantically similar]
  README.md → documentacion/estandar.md
- `Formulario de contacto (data-js=contact-form)` --implements--> `Contrato de campos del formulario (client_name, client_email, selected_services, project_message, kc_website_hp)`  [INFERRED]
  index.html → documentacion/decisiones-pendientes.md
- `Formulario de contacto (data-js=contact-form)` --shares_data_with--> `Edge Function contact (Supabase)`  [INFERRED]
  index.html → documentacion/decisiones-pendientes.md
- `Animations and micro-interactions` --implements--> `Scroll Reveal con IntersectionObserver`  [INFERRED]
  README.md → documentacion/especificacion.md
- `DR-08 Sección Proyectos con casos de ejemplo` --rationale_for--> `Sección #proyectos`  [INFERRED]
  documentacion/decisiones-rediseno.md → index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Backend del formulario (Sprint 3: T-34, T-50, T-51, T-52)** — documentacion_backlog_t_34, documentacion_backlog_t_50, documentacion_backlog_t_51, documentacion_backlog_t_52 [EXTRACTED 1.00]
- **Flujo de envío del formulario: campos → Edge Function contact → tablas kc_** — documentacion_especificacion_form_fields_crossref, documentacion_changelog_contact_edge_function, base_de_datos_readme_kc_clients, base_de_datos_readme_kc_contact_requests, documentacion_decisiones_pendientes_d_02 [EXTRACTED 1.00]
- **Requerimientos de interactividad JavaScript** — documentacion_especificacion_scroll_reveal, documentacion_especificacion_responsive_navigation, documentacion_especificacion_service_selector, documentacion_especificacion_inline_validation [EXTRACTED 1.00]
- **Modulos inicializados por principal.js** — documentacion_arquitectura_principal_js, documentacion_arquitectura_navegacion, documentacion_arquitectura_revelado, documentacion_arquitectura_selector_servicios, documentacion_arquitectura_formulario_contacto, documentacion_arquitectura_pie_de_pagina_anio [EXTRACTED 1.00]
- **HTML/CSS/JS naming contract** — documentacion_estandar_data_js_attributes, documentacion_estandar_dom_selectors, documentacion_estandar_state_classes_const, documentacion_estandar_section_ids [EXTRACTED 1.00]
- **Reveal con mejora progresiva** — documentacion_decisiones_de_d_dd_04, documentacion_decisiones_pendientes_d_08, documentacion_plan_de_trabajo_contradicciones_resueltas [EXTRACTED 1.00]
- **Sistema visual Shelby adaptado a Koda** — documentacion_decisiones_rediseno_dr_01, documentacion_decisiones_rediseno_dr_02, documentacion_decisiones_rediseno_dr_03, documentacion_decisiones_rediseno_dr_04, documentacion_decisiones_rediseno_dr_05, documentacion_decisiones_rediseno_design_md_shelby, documentacion_decisiones_rediseno_paleta_koda [EXTRACTED 1.00]
- **Contact form submission pipeline** — documentacion_estandar_form_field_contract, readme_contact_edge_function, base_de_datos_readme_kc_contact_requests, readme_resend_email, readme_contact_endpoint [INFERRED 0.85]
- **Flujo del formulario de contacto (front → Edge Function → Postgres → Resend)** — index_contact_form, documentacion_decisiones_pendientes_supabase_edge_function_contact, documentacion_decisiones_pendientes_supabase_postgres, documentacion_decisiones_pendientes_resend, documentacion_decisiones_pendientes_contact_to_email [INFERRED 0.85]
- **Koda visual system (Shelby structure + Koda palette)** — claude_koda_palette_rule, documentacion_design_shelby_style, documentacion_estandar_css_variables, claude_band_classes [INFERRED 0.85]
- **Koda Studio Logo Asset Family** — recursos_imagenes_logo_logo_kodastudio_embossed_logo_mockup, recursos_imagenes_logo_logo_kodastudio_mark_logo_mark, recursos_imagenes_logo_logo_kodastudio_wordmark_logo [INFERRED 0.95]

## Communities (44 total, 20 thin omitted)

### Community 0 - "Landing page Koda Studio (index.html)"
Cohesion: 0.15
Nodes (12): SERVICE_LABELS / data-service-value, Formulario de contacto (data-js=contact-form), Sección #contacto, Sección #esencia (Nosotros), Pie de página #footer, Honeypot kc_website_hp, Landing page Koda Studio (index.html), Menú móvil #mobile-menu (+4 more)

### Community 1 - "Controladores y selectores JS"
Cohesion: 0.09
Nodes (28): CONTACT_ENDPOINT, CONTACT_TIMEOUT_MS, DOM_SELECTORS, FORM_FIELDS, REVEAL_THRESHOLD, STATE_CLASSES, iniciarFormularioContacto(), iniciarNavegacion() (+20 more)

### Community 2 - "Bitácora de cambios — Koda Studio"
Cohesion: 0.09
Nodes (25): Sprint 1 - Identidad visual y acabado, T-12 Medallon tactil e isotipo vectorial SVG, Sistema de bandas a sangre (band--dark/plum/light/light-alt), CH-000 Línea base heredada, CH-001 Alineación con la especificación y el estándar, CH-004 Logotipo oficial en la interfaz, CH-011 Rediseño con DESIGN.md, sección Proyectos y móvil, Sección #proyectos con casos de ejemplo (+17 more)

### Community 3 - "Arquitectura MVC y flujo Git"
Cohesion: 0.07
Nodes (29): Convencion de commits (feat, fix, style, refactor, docs, test), Decisiones pendientes (despliegue, recepcion formulario, dominio, analitica, contenido), Estructura de carpetas recomendada, Estructura HTML semantica (#inicio, #esencia, #servicios, #contacto), Flujo Git main/develop/feature con Pull Requests, Formulario de contacto (validacion, envio, confirmacion accesible), Modelo servicios.js (VALID_SERVICES, SERVICE_LABELS), Modelo solicitud-contacto.js (payload, validacion, envio) (+21 more)

### Community 4 - "escena.js"
Cohesion: 0.06
Nodes (25): crearCamaraOrbital(), leerToken(), caja(), CENTRAL, construirEdificio(), construirEscritorio(), construirPlanta(), construirRobot() (+17 more)

### Community 5 - "Identidad visual y secciones"
Cohesion: 0.11
Nodes (25): Mandatory anti-conflict standard (D & A), Pre-commit checklist, Mandatory CSS variables (css/base/variables.css), Developer A responsibilities, Developer D responsibilities, DOM_SELECTORS, Form field contract (client_name, client_email, selected_services, project_message, kc_website_hp), JS naming conventions (+17 more)

### Community 6 - "Rediseño CH-011 (DR-xx)"
Cohesion: 0.15
Nodes (10): Guía DESIGN.md (estilo Shelby), Decisiones del rediseño CH-011, Paleta Koda (linen / plum / bronze), Breakpoints 64rem / 48rem / 22.5rem, Entrega CH-011 (rama diseno_actualizado), Componentes: botones planos, .surface-card, .purpose-card, .service-card, píldoras, Rediseño de la landing (DESIGN.md + móvil), Fuentes --font-display / --font-accent / --font-mono (+2 more)

### Community 7 - "Guía de estilo Shelby"
Cohesion: 0.13
Nodes (15): Band classes (band--dark, band--plum, band--light, band--light-alt), ABCReproMono monospaced labels, Eyebrow Label, Filled Pill Button, Ghost Button, GT-Planar typeface, Hero Headline Block, Layout: stacked full-bleed bands, centered, 1200px max (+7 more)

### Community 8 - "Esquema SQL core"
Cohesion: 0.19
Nodes (19): kc_clients, kc_clients_email_lower_uidx, kc_clients_updated_at, kc_contact_request_services, kc_contact_requests, kc_contact_requests_created_at_idx, kc_contact_requests_ip_created_idx, kc_contact_requests_status_idx (+11 more)

### Community 9 - "Checklist de publicación y plan de reversión"
Cohesion: 0.11
Nodes (17): 1. Antes de publicar, 2. Publicación, 3. Verificación después de publicar (primeros 15 minutos), 4.1 Vercel: volver al despliegue anterior (inmediato, minutos), 4.2 Git: revertir en `main` (definitivo, por PR), 4.3 Supabase / Resend, 4. Reversión, 5. `.vercelignore`: qué se publica (+9 more)

### Community 10 - "Edge Function contact (código)"
Cohesion: 0.18
Nodes (8): kc_devOrigins, kc_htmlEntities, kc_jsonHeaders, kc_prodOrigins, kc_services, kc_hashIp(), KC_MIN_SALT_LENGTH, kc_readIpSalt()

### Community 11 - "Configuración Vercel"
Cohesion: 0.22
Nodes (8): buildCommand, cleanUrls, framework, headers, installCommand, outputDirectory, $schema, trailingSlash

### Community 12 - "Logotipo Koda Studio"
Cohesion: 0.60
Nodes (6): Koda Studio Logo (embossed mockup on linen), KC Monogram with </> Code Symbol, KODA STUDIO Serif Wordmark, Koda Studio Logo Mark (KC monogram only), Plum on Linen Brand Palette, Koda Studio Full Logo (monogram + KODA STUDIO wordmark)

### Community 13 - "Sprint 4 QA y publicación"
Cohesion: 1.00
Nodes (3): Sprint 4 - QA y publicacion, T-44 Deploy, dominio, HTTPS y buzon del correo, T-46 PR develop -> main y tag v1.0.0

### Community 22 - "oficina/js/principal.js"
Cohesion: 0.14
Nodes (22): AGENTES, ZONAS, PROYECTOS, crearPanel(), pintarDetalle(), el(), ETIQUETA_ESTADO, punto() (+14 more)

### Community 23 - "D-02 Recepción del formulario"
Cohesion: 0.21
Nodes (6): Secreto CONTACT_TO_EMAIL, Decisiones pendientes antes de publicar, Resend (envío de correo), Edge Function contact (Supabase), Supabase Postgres (kc_clients, kc_contact_requests), Riesgos y mitigación

### Community 24 - "Plan de trabajo — Landing Koda Studio"
Cohesion: 0.20
Nodes (8): Calendario por sprints S0–S4, Siete contradicciones resueltas, Definición de Terminado (DoD), Plan de trabajo — Landing Koda Studio, Equipo: D (Diego) y A, Estructura MVC en español (js/modelos, vistas, controladores), Fuera de alcance v1 (framework, CMS, blog…), Sección #inicio (Hero)

### Community 26 - "Oficina de agentes"
Cohesion: 0.29
Nodes (6): Añadir un agente, Cómo funciona, En vivo, Oficina de agentes, Pedir un proyecto nuevo, Probar en local

### Community 27 - "Sección #proyectos"
Cohesion: 0.40
Nodes (4): Aurora Dental Studio (caso ficticio), Café Altura (caso ficticio), Sección #proyectos, Ruta Norte Logística (caso ficticio)

### Community 28 - "Aviso de privacidad (borrador)"
Cohesion: 0.14
Nodes (13): 10. Menores de edad, 11. Cambios a este aviso, 1. Quién es responsable de sus datos, 2. Qué datos recogemos, 3. Para qué usamos sus datos, 4. Con qué base los tratamos, 5. Quién más trata sus datos (encargados), 6. Cuánto tiempo guardamos sus datos (+5 more)

### Community 29 - "Dominio remitente verificado en Resend (`CONTACT_FROM_EMAIL`)"
Cohesion: 0.15
Nodes (12): 0. Antes de empezar, 1. Elegir el dominio de envío, 2. Añadir el dominio en Resend, 3. Publicar los registros DNS, 4. Verificar en Resend, 5. Poner el secreto en Supabase, 6. Probar, 7. Revertir (+4 more)

### Community 39 - "DR-09 No tocar JavaScript ni contratos data-js / name"
Cohesion: 0.40
Nodes (3): Contrato de campos del formulario (client_name, client_email, selected_services, project_message, kc_website_hp), Mapa de propiedad de archivos (D / A / compartido), Contratos respetados (data-js, name, CSP vercel.json)

### Community 40 - "Bitácora de cambios — Koda Studio"
Cohesion: 0.10
Nodes (30): Core schema migration (20261120000000_core_schema.sql), Database data model (ER), kc_clients, kc_contact_request_services, kc_contact_requests, kc_project_services, kc_projects, kc_services (+22 more)

### Community 41 - "crearVistaFormularioContacto"
Cohesion: 0.28
Nodes (4): crearVistaFormularioContacto(), establecerError(), ocultarMensaje(), restablecer()

## Ambiguous Edges - Review These
- `Radius and shadow tokens (--radius-card 24px, --shadow-card...)` → `Border radius (4px / 10px, never above 12px)`  [AMBIGUOUS]
  documentacion/DESIGN.md · relation: conceptually_related_to
- `Tarjetas Editoriales (.editorial-card)` → `Border radius (4px / 10px, never above 12px)`  [AMBIGUOUS]
  documentacion/DESIGN.md · relation: conceptually_related_to

## Knowledge Gaps
- **54 isolated node(s):** `Sección #esencia (Nosotros)`, `Pie de página #footer`, `Sección #servicios`, `Cinta de servicios (ticker)`, `graphify skill trigger (/graphify)` (+49 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 186 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **20 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `D-02 Recepción del formulario` connect `D-02 Recepción del formulario` to `Bitácora de cambios — Koda Studio`, `Plan de trabajo — Landing Koda Studio`, `Bitácora de cambios — Koda Studio`, `DR-09 No tocar JavaScript ni contratos data-js / name`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `crearEscena()` (e.g. with `actualizar()` and `ajustarTamano()`) actually correct?**
  _`crearEscena()` has 3 INFERRED edges - model-reasoned connections that need verification._
- **What connects `Sección #esencia (Nosotros)`, `Pie de página #footer`, `Sección #servicios` to the rest of the system?**
  _54 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Controladores y selectores JS` be split into smaller, more focused modules?**
  _Cohesion score 0.09343200740055504 - nodes in this community are weakly interconnected._
- **Why does `CH-001 Alineación con la especificación y el estándar` connect `Bitácora de cambios — Koda Studio` to `Bitácora de cambios — Koda Studio`, `D-02 Recepción del formulario`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Radius and shadow tokens (--radius-card 24px, --shadow-card...)` and `Border radius (4px / 10px, never above 12px)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Tarjetas Editoriales (.editorial-card)` and `Border radius (4px / 10px, never above 12px)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._