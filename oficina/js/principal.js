/**
 * oficina/js/principal.js
 * Punto de entrada de la oficina de agentes.
 */

import { AGENTES, DEPARTAMENTOS } from '../datos/agentes.js';
import { PROYECTOS } from '../datos/proyectos.js';
import { crearEscena } from './escena.js';
import { crearPanel } from './panel.js';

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
        departamentos: DEPARTAMENTOS,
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
        escena?.resaltar(proyecto ? proyecto.tareas.map((t) => t.agente) : null, id);
    }

    escena = crearEscena({
        lienzo: $('lienzo'),
        capaEtiquetas: $('etiquetas'),
        agentes: AGENTES,
        departamentos: DEPARTAMENTOS,
        alSeleccionar: (id) => elegirAgente(id === estado.agente ? null : id),
    });

    if (!escena) {
        $('aviso').hidden = false;
        return;
    }

    // Versión estática: quien tiene una tarea en curso trabaja en su departamento.
    const estados = new Map(AGENTES.map((a) => {
        const tarea = activos.flatMap((p) => p.tareas.map((t) => ({ ...t, proyecto: p.id })))
            .find((t) => t.agente === a.id && t.estado === 'en-curso');
        return [a.id, tarea
            ? { estado: 'trabajando', actividad: tarea.titulo, proyecto: tarea.proyecto }
            : { estado: 'disponible' }];
    }));
    const pintar = () => escena.actualizar({ estados, proyectos: PROYECTOS });
    pintar();
    document.fonts.ready.then(pintar);

    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape') {
            elegirAgente(null);
            elegirProyecto(null);
        }
    });
}

iniciar();
