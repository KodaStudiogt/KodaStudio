/**
 * oficina/js/principal.js
 * Punto de entrada de la oficina de agentes.
 */

import { AGENTES } from '../datos/agentes.js';
import { PROYECTOS } from '../datos/proyectos.js';
import { crearEscena } from './escena.js';
import { crearPanel, tareasDe } from './panel.js';

const $ = (nombre) => document.querySelector(`[data-js="${nombre}"]`);

function iniciar() {
    const activos = PROYECTOS.filter((p) => p.estado === 'activo');
    const abiertas = activos.flatMap((p) => p.tareas).filter((t) => t.estado !== 'hecho').length;
    $('resumen').textContent = `${AGENTES.length} agentes · ${activos.length} proyectos activos · ${abiertas} tareas abiertas`;

    let escena = null;
    const estado = { agente: null, proyecto: null };

    const panel = crearPanel({
        raiz: document.querySelector('.oficina__panel'),
        agentes: AGENTES,
        proyectos: PROYECTOS,
        alElegirAgente: (id) => elegirAgente(id),
        alElegirProyecto: (id) => elegirProyecto(id),
    });

    function elegirAgente(id) {
        estado.agente = id;
        panel.marcarAgente(id);
        escena?.seleccionar(id);
    }

    function elegirProyecto(id) {
        estado.proyecto = id;
        panel.marcarProyecto(id);
        const proyecto = PROYECTOS.find((p) => p.id === id);
        escena?.resaltar(proyecto ? proyecto.tareas.map((t) => t.agente) : null);
    }

    escena = crearEscena({
        lienzo: $('lienzo'),
        capaEtiquetas: $('etiquetas'),
        agentes: AGENTES,
        alSeleccionar: (id) => elegirAgente(id === estado.agente ? null : id),
    });

    if (!escena) {
        $('aviso').hidden = false;
        return;
    }

    const trabajando = new Set(AGENTES
        .filter((a) => tareasDe(a.id, activos).some((t) => t.estado === 'en-curso'))
        .map((a) => a.id));
    escena.marcarTrabajando(trabajando);
    escena.dibujarPizarra(PROYECTOS);
    document.fonts.ready.then(() => escena.dibujarPizarra(PROYECTOS));

    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape') {
            elegirAgente(null);
            elegirProyecto(null);
        }
    });
}

iniciar();
