# Oficina de agentes

Vista 3D interna de Koda Studio: **un edificio en su calle con un piso por línea de proyecto**.
Todos los pisos tienen la misma planta (los seis departamentos, la sala de juntas y la oficina central),
pero en cada piso solo se sientan los agentes que esa línea necesita; un departamento sin agentes queda apagado.

| Piso | Línea | Agentes (además de Claude en la oficina central) |
| --- | --- | --- |
| 4 | Robótica | `director-proyectos`, `ingeniero-robotica`, `desarrollador-backend`, `desarrollador-frontend`, `qa-accesibilidad`, `seguridad`, `analista-finanzas`, `coordinador-operaciones`, `documentacion` |
| 3 | KodaStore (ventas en línea sobre Shopify) | `director-proyectos`, `desarrollador-frontend`, `disenador-ui`, `disenador-marca`, `estratega-marketing`, `contenido-seo`, `analista-finanzas`, `coordinador-operaciones`, `asesor-legal` |
| 2 | Desarrollo web | `director-proyectos`, `desarrollador-frontend`, `desarrollador-backend`, `qa-accesibilidad`, `seguridad`, `devops-despliegue`, `disenador-ui`, `disenador-marca`, `contenido-seo`, `analista-finanzas`, `documentacion`, `asesor-legal` |
| 1 | Koda Suite · ERP + CRM | `director-proyectos`, `desarrollador-frontend`, `desarrollador-backend`, `qa-accesibilidad`, `seguridad`, `devops-despliegue`, `disenador-ui`, `analista-finanzas`, `coordinador-operaciones`, `documentacion`, `asesor-legal` |

Los pisos, sus equipos y qué hace cada agente en cada piso (`foco`) están en `datos/pisos.js`.
Cada proyecto dice su piso con `piso` (sin él va a Desarrollo web). Si un proyecto asigna una tarea a un agente
que no está en el equipo de su piso, ese agente sube como **refuerzo** (botón con borde discontinuo).

Un agente trabaja en el piso del proyecto que indica su estado (`proyecto`); en los demás pisos espera en la sala de juntas.

Departamentos y agentes base:

| Departamento | Agentes |
| --- | --- |
| Dirección (oficina central) | Claude, `director-proyectos` |
| Desarrollo | `desarrollador-frontend`, `desarrollador-backend` (Codex), `qa-accesibilidad`, `seguridad`, `devops-despliegue`, `ingeniero-robotica` |
| Diseño | `disenador-ui`, `disenador-marca` |
| Marketing | `estratega-marketing`, `contenido-seo` |
| Finanzas | `analista-finanzas` |
| Operaciones | `coordinador-operaciones`, `documentacion` |
| Legal | `asesor-legal` |

**Versión en vivo:** Artifact de claude.ai «Oficina Koda Studio» (búscalo en tus artifacts). El enlace no se escribe aquí: este repositorio es público.
Solo entra quien tenga acceso desde su menú *Compartir*; mantenlo limitado a la organización.
`oficina/` está en `.vercelignore`, así que **no** se publica en el sitio de Vercel.

## En vivo

`en-vivo.html` + `js/vivo.js` leen la base de datos del Artifact y repintan la escena al instante:

| Colección | Documento | Campos |
| --- | --- | --- |
| `agentes` | `<id del agente>` | `estado` (`trabajando` · `disponible` · `bloqueado`), `actividad`, `proyecto`, `actualizado` |
| `proyectos` | `<id del proyecto>` | `nombre`, `cliente`, `piso`, `estado`, `prioridad`, `alta`, `resumen`, `orden`, `tareas[]` |
| `actividad` | `a-<fecha>-<hora>` | `agente`, `texto`, `proyecto`, `momento` |

Solo el propietario y los editores escriben (regla `write: admin`); el resto solo mira.
Claude escribe ahí cada paso mientras los agentes trabajan: al empezar una tarea, al terminarla y si se bloquea.
Para republicar tras cambiar código, publica `oficina/en-vivo.html` en esa misma URL con los mismos archivos de apoyo.

`index.html` + `js/principal.js` es la versión estática (lee `datos/proyectos.js`) para probar en local.

## Cómo funciona

| Pieza | Archivo |
| --- | --- |
| Plantilla de agentes (rol, especialidades, color, escritorio) | `datos/agentes.js` |
| Pisos del edificio y equipo de cada piso | `datos/pisos.js` |
| Reglas de pisos (equipo, refuerzos, piso de un proyecto o de un agente) | `js/pisos.js` |
| Proyectos y tareas asignadas | `datos/proyectos.js` |
| Definición de cada agente como subagente de Claude Code | `../.claude/agents/<id>.md` |
| Escena 3D (calle, edificio por pisos, departamentos, robots) | `js/escena.js` |
| Panel lateral (piso, ficha, equipo, proyectos) y botonera de pisos | `js/panel.js` |
| Three.js r180, guardado en el repo (la CSP no permite CDN) | `vendor/three/` |

Los colores de los agentes son tokens `--color-agente-*` en `css/base/variables.css`; la escena los lee en tiempo de ejecución, así que ningún JS ni CSS de la oficina escribe hex.

Vistas: **Edificio** (todos los pisos cerrados; toca uno o usa la botonera) y **piso** (los de abajo cerrados, el elegido abierto y los de arriba solo como estructura). `Esc` cierra la ficha y, después, vuelve al edificio.

Un agente con alguna tarea `en-curso` aparece trabajando en el piso de ese proyecto (teclea y su pantalla brilla). Al elegir un proyecto se abre su piso y se marcan en el suelo los agentes que participan.

## Pedir un proyecto nuevo

Pídeselo a Claude en una sesión («nuevo proyecto: …»). El agente `director-proyectos`:

1. desglosa el proyecto en tareas cerrables;
2. asigna cada tarea según las `especialidades` de `datos/agentes.js`, repartiendo la carga;
3. elige el `piso` del proyecto y lo añade al principio de `datos/proyectos.js`;
4. responde con la tabla tarea · agente · motivo.

Para cambiar el estado de una tarea, edita su `estado` (`pendiente`, `en-curso`, `hecho`).

## Añadir un agente

1. Crea `.claude/agents/<id>.md` con `name: <id>`, `description` y su prompt.
2. Añade el agente a `datos/agentes.js` y súmalo al `equipo` de los pisos que lo necesiten en `datos/pisos.js` (máximo seis por departamento y piso).
3. Añade su token `--color-agente-<nombre>` a `css/base/variables.css`.

## Probar en local

Sirve la raíz del repo con cualquier servidor estático y abre `/oficina/`. Los ES modules no cargan desde `file://`.
