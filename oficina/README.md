# Oficina de agentes

Vista 3D interna de Koda Studio: el edificio en su calle y, dentro, los agentes de IA por departamento.

| Departamento | Agentes |
| --- | --- |
| Dirección (oficina central) | Claude, `director-proyectos` |
| Desarrollo | `desarrollador-frontend`, `desarrollador-backend`, `qa-accesibilidad`, `seguridad`, `devops-despliegue` |
| Diseño | `disenador-ui`, `disenador-marca` |
| Marketing | `estratega-marketing`, `contenido-seo` |
| Finanzas | `analista-finanzas` |
| Operaciones | `coordinador-operaciones`, `documentacion` |
| Legal | `asesor-legal` |

Cada proyecto declara sus `departamentos`: solo esos se encienden en la oficina y solo sus agentes reciben tareas. Un agente que trabaja va a su escritorio en su departamento; libre, espera en la sala de juntas.

**Versión en vivo:** Artifact de claude.ai «Oficina Koda Studio» (búscalo en tus artifacts). El enlace no se escribe aquí: este repositorio es público.
Solo entra quien tenga acceso desde su menú *Compartir*; mantenlo limitado a la organización.
`oficina/` está en `.vercelignore`, así que **no** se publica en el sitio de Vercel.

## En vivo

`en-vivo.html` + `js/vivo.js` leen la base de datos del Artifact y repintan la escena al instante:

| Colección | Documento | Campos |
| --- | --- | --- |
| `agentes` | `<id del agente>` | `estado` (`trabajando` · `disponible` · `bloqueado`), `actividad`, `proyecto`, `actualizado` |
| `proyectos` | `<id del proyecto>` | `nombre`, `cliente`, `estado`, `prioridad`, `alta`, `resumen`, `orden`, `tareas[]` |
| `actividad` | `a-<fecha>-<hora>` | `agente`, `texto`, `proyecto`, `momento` |

Solo el propietario y los editores escriben (regla `write: admin`); el resto solo mira.
Claude escribe ahí cada paso mientras los agentes trabajan: al empezar una tarea, al terminarla y si se bloquea.
Para republicar tras cambiar código, publica `oficina/en-vivo.html` en esa misma URL con los mismos archivos de apoyo.

`index.html` + `js/principal.js` es la versión estática (lee `datos/proyectos.js`) para probar en local.

## Cómo funciona

| Pieza | Archivo |
| --- | --- |
| Plantilla de agentes (rol, especialidades, color, escritorio) | `datos/agentes.js` |
| Proyectos y tareas asignadas | `datos/proyectos.js` |
| Definición de cada agente como subagente de Claude Code | `../.claude/agents/<id>.md` |
| Escena 3D (calle, edificio, departamentos, robots) | `js/escena.js` |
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
