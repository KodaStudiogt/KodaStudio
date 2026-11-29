/**
 * oficina/js/principal.js
 * Punto de entrada de la oficina de agentes (versión estática, para local).
 */

import { AGENTES, DEPARTAMENTOS } from '../datos/agentes.js';
import { PISOS } from '../datos/pisos.js';
import { PROYECTOS } from '../datos/proyectos.js';
import { crearEscena } from './escena.js';
import { crearPanel, crearSelectorPisos } from './panel.js';
import { pisoDeProyecto, pisoDelEstado, pisosDelAgente } from './pisos.js';

const $ = (nombre) => document.querySelector(`[data-js="${nombre}"]`);
const porId = new Map(AGENTES.map((a) => [a.id, a]));

function iniciar() {
    const activos = PROYECTOS.filter((p) => p.estado === 'activo');
    const abiertas = activos.flatMap((p) => p.tareas).filter((t) => t.estado !== 'hecho').length;
    $('resumen').textContent = `${PISOS.length} pisos · ${AGENTES.length} agentes · ${activos.length} proyectos activos · ${abiertas} tareas abiertas`;

    let escena = null;
    let panel = null;
    const estado = { piso: null, agente: null, proyecto: null };

    // Versión estática: quien tiene una tarea en curso trabaja en el piso de ese proyecto.
    const estados = new Map(AGENTES.map((a) => {
        const tarea = activos.flatMap((p) => p.tareas.map((t) => ({ ...t, proyecto: p.id })))
            .find((t) => t.agente === a.id && t.estado === 'en-curso');
        return [a.id, tarea
            ? { estado: 'trabajando', actividad: tarea.titulo, proyecto: tarea.proyecto }
            : { estado: 'disponible' }];
    }));

    const selector = crearSelectorPisos({ raiz: $('pisos'), pisos: PISOS, alElegir: (id) => elegirPiso(id) });

    function pintarPanel() {
        panel = crearPanel({
            raiz: document.querySelector('.oficina__panel'),
            agentes: AGENTES,
            departamentos: DEPARTAMENTOS,
            proyectos: PROYECTOS,
            pisos: PISOS,
            piso: estado.piso,
            alElegirAgente: (id) => elegirAgente(id),
            alElegirProyecto: (id) => elegirProyecto(id),
        });
        panel.marcarAgente(estado.agente);
        panel.marcarProyecto(estado.proyecto);
    }

    function elegirPiso(id) {
        estado.piso = id;
        estado.agente = null;
        estado.proyecto = null;
        selector.marcar(id);
        escena?.verPiso(id);
        pintarPanel();
    }

    function elegirAgente(id) {
        if (id) {
            const suyos = pisosDelAgente(id, PROYECTOS, PISOS, porId);
            if (!suyos.includes(estado.piso)) {
                const ocupado = pisoDelEstado(id, estados.get(id), PROYECTOS, PISOS);
                const destino = suyos.includes(ocupado) ? ocupado : suyos[0];
                if (destino) elegirPiso(destino);
            }
        }
        estado.agente = id;
        panel.marcarAgente(id);
        escena?.seleccionar(id);
    }

    function elegirProyecto(id) {
        const proyecto = PROYECTOS.find((p) => p.id === id);
        if (proyecto && pisoDeProyecto(proyecto, PISOS) !== estado.piso) elegirPiso(pisoDeProyecto(proyecto, PISOS));
        estado.proyecto = id;
        panel.marcarProyecto(id);
        escena?.resaltar(proyecto ? proyecto.tareas.map((t) => t.agente) : null, id);
    }

    pintarPanel();
    selector.marcar(null);
    escena = crearEscena({
        lienzo: $('lienzo'),
        capaEtiquetas: $('etiquetas'),
        agentes: AGENTES,
        departamentos: DEPARTAMENTOS,
        pisos: PISOS,
        alSeleccionar: (id) => elegirAgente(id === estado.agente ? null : id),
        alElegirPiso: (id) => elegirPiso(id),
    });

    if (!escena) {
        $('aviso').hidden = false;
        return;
    }

    const pintar = () => escena.actualizar({ estados, proyectos: PROYECTOS });
    pintar();
    document.fonts.ready.then(pintar);

    document.addEventListener('keydown', (evento) => {
        if (evento.key !== 'Escape') return;
        if (estado.agente || estado.proyecto) {
            elegirAgente(null);
            elegirProyecto(null);
        } else if (estado.piso) {
            elegirPiso(null);
        }
    });
}

iniciar();
