# KodaStudio

## Diseño
La guía de estilo visual del proyecto está en `documentacion/DESIGN.md` (estilo "Shelby": tipografía grande y centrada, bandas de color a sangre, etiquetas monoespaciadas, radios ≤ 12px, sin sombras).
Léela antes de hacer cualquier cambio visual (HTML/CSS) y respeta su estructura, tipografía, radios y reglas de "Do's and Don'ts".

**Colores:** se usa la paleta propia de Koda (linen / plum / bronze), no la de Shelby. Todos los colores viven como tokens en `css/base/variables.css`; ningún otro CSS escribe hex. Bandas: `band--dark` (plum-dark), `band--plum`, `band--light` (linen), `band--light-alt` (linen-dark); el pie usa charcoal.

## Contratos que no se rompen
- Los `data-js="…"` de `js/configuracion/selectores.js` y los `name` del formulario (contrato con la Edge Function `contact`).
- El sitio es estático (HTML + CSS + ES modules, sin build) y la CSP de `vercel.json` no permite estilos ni scripts en línea.

## Oficina de agentes
El equipo de agentes de IA vive en `.claude/agents/` (subagentes de Claude Code) y se ve en 3D en `oficina/` (guía en `oficina/README.md`).
El estudio tiene seis departamentos (Desarrollo, Diseño, Marketing, Finanzas, Operaciones y Legal) más la Dirección; cada agente pertenece a uno (`departamento` en `oficina/datos/agentes.js`).
Cuando el usuario pida un proyecto nuevo, usa el agente `director-proyectos`: elige **solo los departamentos que el proyecto necesita**, desglosa en tareas, asígnalas a agentes de esos departamentos y registra el reparto (con `departamentos`) al principio de `oficina/datos/proyectos.js`.
Todos los proyectos de clientes siguen la misma estructura: `documentacion/estructura-proyectos.md` (repo propio `KodaStudiogt/<Cliente>`, `docs/` por departamento, ramas `main` y `desarrollo/vN`, copia local en `proyectos/<cliente>/` que nunca se sube a este repo público).
Agentes de apoyo al desarrollo (fuera de los departamentos): `explore` (Explore, Haiku, solo lectura), `implementer` (Sonnet, implementa y prueba tareas aprobadas), `vigilante-cambios`, `ejecutor-pruebas` y `revisor-errores`. El backend (`desarrollador-backend`) es **Codex**: delega en Codex CLI y revisa su resultado.
La oficina en vivo es un Artifact de claude.ai («Oficina Koda Studio», en los artifacts del propietario; el enlace no se escribe en este repo porque es público): registra también el proyecto en su base de datos y, mientras los agentes trabajan, actualiza `agentes/<id>` (estado y actividad) y añade un documento a `actividad` en cada paso real. Nunca escribas actividad que no haya ocurrido.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- When graphify-out/graph.json exists, run `graphify query "<question>"` before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. Read raw files only for lines the graph or an earlier read already located. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.
