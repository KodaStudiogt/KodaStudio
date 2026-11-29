/**
 * oficina/js/pisos.js
 * Reglas del edificio que comparten la escena, el panel y las dos entradas:
 * en qué piso vive cada proyecto, quién trabaja en cada piso y en qué piso
 * está trabajando ahora un agente.
 */

import { PISO_POR_DEFECTO } from '../datos/pisos.js';

/** Id del piso de un proyecto (su `piso`, o el de por defecto si no existe). */
export function pisoDeProyecto(proyecto, pisos) {
    const id = proyecto && proyecto.piso;
    return pisos.some((p) => p.id === id) ? id : PISO_POR_DEFECTO;
}

export function proyectosDelPiso(pisoId, proyectos, pisos) {
    return proyectos.filter((p) => pisoDeProyecto(p, pisos) === pisoId);
}

/**
 * Equipo de un piso: Claude, el equipo fijo y, como refuerzo, quien tenga
 * tareas en un proyecto del piso sin estar en el equipo fijo.
 * Devuelve [{ agente, foco, refuerzo }] con el objeto completo del agente.
 */
export function equipoDelPiso(piso, proyectos, pisos, porId) {
    const equipo = [];
    const vistos = new Set();
    const sumar = (id, foco, refuerzo) => {
        const agente = porId.get(id);
        if (!agente || vistos.has(id)) return;
        vistos.add(id);
        equipo.push({ agente, foco, refuerzo });
    };
    sumar('claude', 'Coordina el piso desde la oficina central', false);
    piso.equipo.forEach((m) => sumar(m.agente, m.foco, false));
    proyectosDelPiso(piso.id, proyectos, pisos).forEach((proyecto) => {
        proyecto.tareas.forEach((t) => sumar(t.agente, `Refuerzo en ${proyecto.nombre}`, true));
    });
    return equipo;
}

/** Ids de los pisos en los que trabaja un agente. */
export function pisosDelAgente(agenteId, proyectos, pisos, porId) {
    return pisos.filter((piso) => equipoDelPiso(piso, proyectos, pisos, porId).some((m) => m.agente.id === agenteId))
        .map((p) => p.id);
}

/**
 * Piso en el que un agente está ocupado ahora: el del proyecto de su estado
 * o, si no lo dice, el de su primera tarea en curso. null si no se sabe.
 */
export function pisoDelEstado(agenteId, datos, proyectos, pisos) {
    if (datos && datos.proyecto) {
        const proyecto = proyectos.find((p) => p.id === datos.proyecto);
        if (proyecto) return pisoDeProyecto(proyecto, pisos);
    }
    const conTarea = proyectos.find((p) => p.estado === 'activo'
        && p.tareas.some((t) => t.agente === agenteId && t.estado === 'en-curso'));
    return conTarea ? pisoDeProyecto(conTarea, pisos) : null;
}
