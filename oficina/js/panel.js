/**
 * oficina/js/panel.js
 * Panel lateral: ficha del agente, equipo y proyectos.
 * Todo con nodos del DOM (sin innerHTML) para no interpretar texto de los datos.
 */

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

export function crearPanel({ raiz, agentes, departamentos = [], proyectos, alElegirAgente, alElegirProyecto }) {
    const porId = new Map(agentes.map((a) => [a.id, a]));
    const nombreDepto = new Map([['direccion', 'Dirección'], ...departamentos.map((d) => [d.id, d.nombre])]);
    const tokenDepto = new Map(departamentos.map((d) => [d.id, d.token]));
    const detalle = raiz.querySelector('[data-js="detalle-agente"]');
    const lista = raiz.querySelector('[data-js="lista-agentes"]');
    const listaProyectos = raiz.querySelector('[data-js="lista-proyectos"]');
    const botones = new Map();
    const tarjetas = new Map();
    lista.replaceChildren();
    listaProyectos.replaceChildren();

    // Equipo.
    agentes.forEach((agente) => {
        const abiertas = tareasDe(agente.id, proyectos).filter((t) => t.estado !== 'hecho').length;
        const item = el('li');
        const boton = el('button', 'boton-agente');
        boton.type = 'button';
        boton.setAttribute('aria-pressed', 'false');
        boton.append(punto(agente.token), el('span', '', agente.nombre), el('span', 'boton-agente__carga', String(abiertas)));
        boton.title = `${agente.rol} · ${abiertas} tareas abiertas`;
        boton.addEventListener('click', () => alElegirAgente(boton.getAttribute('aria-pressed') === 'true' ? null : agente.id));
        item.append(boton);
        lista.append(item);
        botones.set(agente.id, boton);
    });

    // Proyectos.
    if (proyectos.length === 0) {
        listaProyectos.append(el('li', 'vacio', 'Aún no hay proyectos. Pídele uno nuevo a Dirección.'));
    }
    proyectos.forEach((proyecto) => {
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
                el('p', 'panel__texto', 'Toca un escritorio o un nombre del equipo para ver su rol y sus tareas.'),
            );
            detalle.firstChild.id = 'titulo-agente';
            return;
        }
        const titulo = el('h2', 'panel__titulo', agente.rol);
        titulo.id = 'titulo-agente';
        const subagente = el('p', 'panel__texto', agente.id === 'claude'
            ? 'Oficina central'
            : `Departamento de ${nombreDepto.get(agente.departamento) ?? agente.departamento} · .claude/agents/${agente.id}.md`);
        const especialidades = el('div', 'panel__etiquetas');
        agente.especialidades.forEach((e) => especialidades.append(el('span', 'insignia', e)));

        const tareas = tareasDe(agente.id, proyectos);
        const listaTareas = el('ul', 'proyecto__tareas');
        if (tareas.length === 0) listaTareas.append(el('li', 'vacio', 'Sin tareas asignadas: disponible.'));
        tareas.forEach((tarea) => {
            const fila = el('li', `tarea tarea--${tarea.estado}`);
            fila.append(
                el('span', 'tarea__titulo', tarea.titulo),
                el('span', 'tarea__agente', `${tarea.proyecto.nombre} · ${ETIQUETA_ESTADO[tarea.estado] ?? tarea.estado}`),
            );
            listaTareas.append(fila);
        });
        detalle.append(titulo, subagente, especialidades, listaTareas);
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
