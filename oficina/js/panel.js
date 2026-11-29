/**
 * oficina/js/panel.js
 * Panel lateral (piso, ficha del agente, equipo y proyectos) y el selector
 * de pisos que flota sobre la escena.
 * Todo con nodos del DOM (sin innerHTML) para no interpretar texto de los datos.
 */

import { equipoDelPiso, pisosDelAgente, proyectosDelPiso } from './pisos.js';

const ETIQUETA_ESTADO = { pendiente: 'Pendiente', 'en-curso': 'En curso', hecho: 'Hecho' };

function el(etiqueta, clase, texto) {
    const nodo = document.createElement(etiqueta);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
}

function punto(token) {
    const nodo = el('span', 'punto');
    nodo.style.background = `var(${token})`;
    nodo.setAttribute('aria-hidden', 'true');
    return nodo;
}

export function tareasDe(agenteId, proyectos) {
    return proyectos.flatMap((proyecto) => proyecto.tareas
        .filter((tarea) => tarea.agente === agenteId)
        .map((tarea) => ({ ...tarea, proyecto })));
}

/** Botonera de pisos (como la de un ascensor): de arriba abajo y «Edificio». */
export function crearSelectorPisos({ raiz, pisos, alElegir }) {
    raiz.replaceChildren();
    const botones = new Map();
    const boton = (id, numero, texto, token) => {
        const b = el('button', 'piso-boton');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        const marca = el('span', 'piso-boton__numero', numero);
        if (token) marca.style.setProperty('--color-piso', `var(${token})`);
        b.append(marca, el('span', 'piso-boton__nombre', texto));
        b.addEventListener('click', () => alElegir(id));
        raiz.append(b);
        botones.set(id, b);
    };
    [...pisos].reverse().forEach((p) => boton(p.id, String(p.numero), p.corto, p.token));
    boton(null, 'E', 'Edificio');
    return {
        marcar(id) {
            botones.forEach((b, pisoId) => b.setAttribute('aria-pressed', String(pisoId === id)));
        },
    };
}

export function crearPanel({ raiz, agentes, departamentos = [], proyectos, pisos, piso = null, alElegirAgente, alElegirProyecto }) {
    const porId = new Map(agentes.map((a) => [a.id, a]));
    const nombreDepto = new Map([['direccion', 'Dirección'], ...departamentos.map((d) => [d.id, d.nombre])]);
    const tokenDepto = new Map(departamentos.map((d) => [d.id, d.token]));
    const pisoPorId = new Map(pisos.map((p) => [p.id, p]));
    const pisoActual = piso ? pisoPorId.get(piso) : null;
    const equipo = pisoActual ? equipoDelPiso(pisoActual, proyectos, pisos, porId) : null;
    const focoDe = new Map((equipo || []).map((m) => [m.agente.id, m]));
    const visibles = pisoActual ? proyectosDelPiso(pisoActual.id, proyectos, pisos) : proyectos;

    const detallePiso = raiz.querySelector('[data-js="detalle-piso"]');
    const detalle = raiz.querySelector('[data-js="detalle-agente"]');
    const lista = raiz.querySelector('[data-js="lista-agentes"]');
    const listaProyectos = raiz.querySelector('[data-js="lista-proyectos"]');
    const botones = new Map();
    const tarjetas = new Map();
    lista.replaceChildren();
    listaProyectos.replaceChildren();

    // Piso.
    if (detallePiso) {
        detallePiso.replaceChildren();
        if (pisoActual) {
            const conAgentes = new Set(equipo.map((m) => m.agente.departamento));
            const titulo = el('h2', 'panel__titulo', pisoActual.nombre);
            titulo.id = 'titulo-piso';
            const deptos = el('div', 'panel__etiquetas');
            departamentos.forEach((d) => {
                const insignia = el('span', conAgentes.has(d.id) ? 'insignia' : 'insignia insignia--apagada');
                if (conAgentes.has(d.id)) insignia.append(punto(d.token));
                insignia.append(conAgentes.has(d.id) ? d.nombre : `${d.nombre} · sin agentes`);
                deptos.append(insignia);
            });
            detallePiso.append(
                el('p', 'panel__eyebrow', `Piso ${pisoActual.numero}`),
                titulo,
                el('p', 'panel__texto', pisoActual.resumen),
                el('p', 'panel__texto', `${equipo.length - 1} de ${agentes.length - 1} agentes trabajan aquí, más Claude en la oficina central.`),
                deptos,
            );
        } else {
            const titulo = el('h2', 'panel__titulo', 'Edificio Koda Studio');
            titulo.id = 'titulo-piso';
            const listaPisos = el('ul', 'panel__pisos');
            [...pisos].reverse().forEach((p) => {
                const n = equipoDelPiso(p, proyectos, pisos, porId).length - 1;
                const fila = el('li', 'panel__piso');
                fila.append(punto(p.token), el('span', '', `${p.numero} · ${p.nombre}`), el('span', 'tarea__agente', `${n} agentes`));
                listaPisos.append(fila);
            });
            detallePiso.append(
                el('p', 'panel__eyebrow', `${pisos.length} pisos`),
                titulo,
                el('p', 'panel__texto', 'Un piso por línea de proyecto. Todos tienen los mismos departamentos; en cada uno solo trabajan los agentes que esa línea necesita. Elige un piso para entrar.'),
                listaPisos,
            );
        }
    }

    // Equipo: el del piso abierto, o todos en la vista de edificio.
    const miembros = equipo || agentes.map((agente) => ({ agente, foco: agente.rol, refuerzo: false }));
    miembros.forEach(({ agente, refuerzo }) => {
        const abiertas = tareasDe(agente.id, visibles).filter((t) => t.estado !== 'hecho').length;
        const item = el('li');
        const boton = el('button', refuerzo ? 'boton-agente boton-agente--refuerzo' : 'boton-agente');
        boton.type = 'button';
        boton.setAttribute('aria-pressed', 'false');
        boton.append(punto(agente.token), el('span', '', agente.nombre), el('span', 'boton-agente__carga', String(abiertas)));
        boton.title = `${focoDe.get(agente.id)?.foco ?? agente.rol} · ${abiertas} tareas abiertas`;
        boton.addEventListener('click', () => alElegirAgente(boton.getAttribute('aria-pressed') === 'true' ? null : agente.id));
        item.append(boton);
        lista.append(item);
        botones.set(agente.id, boton);
    });

    // Proyectos del piso (o todos).
    if (visibles.length === 0) {
        listaProyectos.append(el('li', 'vacio', pisoActual
            ? 'Aún no hay proyectos en este piso. Pídele uno nuevo a Dirección.'
            : 'Aún no hay proyectos. Pídele uno nuevo a Dirección.'));
    }
    visibles.forEach((proyecto) => {
        const hechas = proyecto.tareas.filter((t) => t.estado === 'hecho').length;
        const item = el('li', 'proyecto');
        const cabecera = el('button', 'proyecto__cabecera');
        cabecera.type = 'button';
        cabecera.setAttribute('aria-pressed', 'false');
        cabecera.append(
            el('span', 'proyecto__nombre', proyecto.nombre),
            el('span', `insignia insignia--${proyecto.prioridad}`, `Prioridad ${proyecto.prioridad}`),
            el('span', 'insignia', proyecto.estado),
            el('span', 'insignia', `${hechas}/${proyecto.tareas.length}`),
        );
        cabecera.addEventListener('click', () => alElegirProyecto(cabecera.getAttribute('aria-pressed') === 'true' ? null : proyecto.id));

        const resumen = el('p', 'proyecto__resumen', `${proyecto.cliente} · ${proyecto.resumen}`);
        const deptos = el('div', 'panel__etiquetas');
        const usados = Array.isArray(proyecto.departamentos) && proyecto.departamentos.length
            ? proyecto.departamentos
            : [...new Set(proyecto.tareas.map((t) => porId.get(t.agente)?.departamento).filter((d) => d && d !== 'direccion'))];
        usados.forEach((id) => {
            const insignia = el('span', 'insignia');
            if (tokenDepto.has(id)) insignia.append(punto(tokenDepto.get(id)));
            insignia.append(nombreDepto.get(id) ?? id);
            deptos.append(insignia);
        });
        const tareas = el('ul', 'proyecto__tareas');
        proyecto.tareas.forEach((tarea) => {
            const agente = porId.get(tarea.agente);
            const fila = el('li', `tarea tarea--${tarea.estado}`);
            fila.append(
                punto(agente ? agente.token : '--color-muted'),
                el('span', 'tarea__titulo', tarea.titulo),
                el('span', 'tarea__agente', `${agente ? agente.nombre : tarea.agente} · ${ETIQUETA_ESTADO[tarea.estado] ?? tarea.estado}`),
            );
            tareas.append(fila);
        });

        item.append(cabecera, resumen, deptos, tareas);
        listaProyectos.append(item);
        tarjetas.set(proyecto.id, { item, cabecera });
    });

    function pintarDetalle(agente) {
        detalle.replaceChildren();
        if (!agente) {
            detalle.append(
                el('h2', 'panel__titulo', 'Elige un agente'),
                el('p', 'panel__texto', pisoActual
                    ? 'Toca un robot o un nombre del equipo para ver qué hace en este piso.'
                    : 'Toca un nombre del equipo para ir al piso donde trabaja.'),
            );
            detalle.firstChild.id = 'titulo-agente';
            return;
        }
        const titulo = el('h2', 'panel__titulo', agente.rol);
        titulo.id = 'titulo-agente';
        const subagente = el('p', 'panel__texto', agente.id === 'claude'
            ? 'Oficina central de cada piso'
            : `Departamento de ${nombreDepto.get(agente.departamento) ?? agente.departamento} · .claude/agents/${agente.id}.md`);
        const bloques = [titulo, subagente];
        const miembro = focoDe.get(agente.id);
        if (miembro) bloques.push(el('p', 'panel__foco', `En este piso: ${miembro.foco}`));

        const especialidades = el('div', 'panel__etiquetas');
        agente.especialidades.forEach((e) => especialidades.append(el('span', 'insignia', e)));
        bloques.push(especialidades);

        const suyos = pisosDelAgente(agente.id, proyectos, pisos, porId);
        if (suyos.length) {
            const enPisos = el('div', 'panel__etiquetas');
            suyos.forEach((id) => {
                const p = pisoPorId.get(id);
                const insignia = el('span', id === piso ? 'insignia insignia--actual' : 'insignia');
                insignia.append(punto(p.token), `Piso ${p.numero} · ${p.corto}`);
                enPisos.append(insignia);
            });
            bloques.push(enPisos);
        }

        const tareas = tareasDe(agente.id, visibles);
        const listaTareas = el('ul', 'proyecto__tareas');
        if (tareas.length === 0) listaTareas.append(el('li', 'vacio', pisoActual ? 'Sin tareas en este piso: disponible.' : 'Sin tareas asignadas: disponible.'));
        tareas.forEach((tarea) => {
            const fila = el('li', `tarea tarea--${tarea.estado}`);
            fila.append(
                el('span', 'tarea__titulo', tarea.titulo),
                el('span', 'tarea__agente', `${tarea.proyecto.nombre} · ${ETIQUETA_ESTADO[tarea.estado] ?? tarea.estado}`),
            );
            listaTareas.append(fila);
        });
        bloques.push(listaTareas);
        detalle.append(...bloques);
    }

    return {
        marcarAgente(id) {
            botones.forEach((boton, agenteId) => boton.setAttribute('aria-pressed', String(agenteId === id)));
            pintarDetalle(id ? porId.get(id) : null);
        },
        marcarProyecto(id) {
            tarjetas.forEach(({ item, cabecera }, proyectoId) => {
                item.classList.toggle('is-activo', proyectoId === id);
                cabecera.setAttribute('aria-pressed', String(proyectoId === id));
            });
        },
    };
}
