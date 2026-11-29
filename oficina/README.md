# Oficina de agentes

Vista 3D interna con los agentes de IA de Koda Studio y el reparto de proyectos.
Se publica en `/oficina` (con `noindex`; no tiene enlace desde la landing).

## Cómo funciona

| Pieza | Archivo |
| --- | --- |
| Plantilla de agentes (rol, especialidades, color, escritorio) | `datos/agentes.js` |
| Proyectos y tareas asignadas | `datos/proyectos.js` |
| Definición de cada agente como subagente de Claude Code | `../.claude/agents/<id>.md` |
| Escena 3D (sala, escritorios, robots) | `js/escena.js` |
| Panel lateral (ficha, equipo, proyectos) | `js/panel.js` |
| Three.js r180, guardado en el repo (la CSP no permite CDN) | `vendor/three/` |

Los colores de los agentes son tokens `--color-agente-*` en `css/base/variables.css`; la escena los lee en tiempo de ejecución, así que ningún JS ni CSS de la oficina escribe hex.

Un agente con alguna tarea `en-curso` aparece trabajando (teclea y su pantalla brilla). Al elegir un proyecto se marcan en el suelo los agentes que participan.

## Pedir un proyecto nuevo

Pídeselo a Claude en una sesión («nuevo proyecto: …»). El agente `director-proyectos`:

1. desglosa el proyecto en tareas cerrables;
2. asigna cada tarea según las `especialidades` de `datos/agentes.js`, repartiendo la carga;
3. añade el proyecto al principio de `datos/proyectos.js`;
4. responde con la tabla tarea · agente · motivo.

Para cambiar el estado de una tarea, edita su `estado` (`pendiente`, `en-curso`, `hecho`).

## Añadir un agente

1. Crea `.claude/agents/<id>.md` con `name: <id>`, `description` y su prompt.
2. Añade el agente a `datos/agentes.js` con un `puesto` libre (x entre -9 y 9, z entre -6 y 7).
3. Añade su token `--color-agente-<nombre>` a `css/base/variables.css`.

## Probar en local

Sirve la raíz del repo con cualquier servidor estático y abre `/oficina/`. Los ES modules no cargan desde `file://`.
