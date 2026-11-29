/**
 * oficina/js/vivo.js
 * Entrada de la oficina EN VIVO (Artifact privado de claude.ai).
 *
 * Lee el estado de la base de datos del Artifact y lo pinta en tiempo real:
 *   agentes/<id>    { estado: 'trabajando' | 'disponible' | 'bloqueado', actividad, proyecto, actualizado }
 *   proyectos/<id>  { nombre, cliente, piso, estado, prioridad, alta, resumen, orden, tareas: [{ agente, titulo, estado }] }
 *   actividad/<id>  { agente, texto, proyecto, momento }
 * Solo Claude (como propietario) y los editores escriben; el resto solo mira.
 */

import { AGENTES, DEPARTAMENTOS } from '../datos/agentes.js';
import { PISOS } from '../datos/pisos.js';
import { crearEscena } from './escena.js';
import { crearPanel, crearSelectorPisos } from './panel.js';
import { pisoDeProyecto, pisoDelEstado, pisosDelAgente } from './pisos.js';

const $ = (nombre) => document.querySelector(`[data-js="${nombre}"]`);
const porId = new Map(AGENTES.map((a) => [a.id, a]));

const estado = {
    agentes: new Map(),
    proyectos: [],
    actividad: [],
    piso: null,
    agente: null,
    proyecto: null,
};

let escena = null;
let panel = null;
let selector = null;

function hace(momento) {
    const segundos = Math.max(0, (Date.now() - new Date(momento).getTime()) / 1000);
    if (!Number.isFinite(segundos)) return '';
    if (segundos < 60) return 'ahora';
    if (segundos < 3600) return `hace ${Math.round(segundos / 60)} min`;
    if (segundos < 86400) return `hace ${Math.round(segundos / 3600)} h`;
    return `hace ${Math.round(segundos / 86400)} d`;
}

function pintarResumen() {
    const activos = estado.proyectos.filter((p) => p.estado === 'activo');
    const trabajando = [...estado.agentes.entries()].filter(([id, a]) => id !== 'claude' && a.estado === 'trabajando').length;
    $('resumen').textContent = `${PISOS.length} pisos · ${trabajando} de ${AGENTES.length - 1} agentes trabajando · ${activos.length} proyectos activos`;
}

function pintarPanel() {
    panel = crearPanel({
        raiz: document.querySelector('.oficina__panel'),
        agentes: AGENTES,
        departamentos: DEPARTAMENTOS,
        proyectos: estado.proyectos,
        pisos: PISOS,
        piso: estado.piso,
        alElegirAgente: elegirAgente,
        alElegirProyecto: elegirProyecto,
    });
    panel.marcarAgente(estado.agente);
    panel.marcarProyecto(estado.proyecto);
}

function pintarEscena() {
    escena?.actualizar({ estados: estado.agentes, proyectos: estado.proyectos });
}

function pintarActividad() {
    const lista = $('actividad');
    lista.replaceChildren();
    if (estado.actividad.length === 0) {
        const vacio = document.createElement('li');
        vacio.className = 'vacio';
        vacio.textContent = 'Aún no hay actividad. Cuando los agentes trabajen, cada paso aparecerá aquí.';
        lista.append(vacio);
        return;
    }
    estado.actividad.forEach((evento) => {
        const agente = porId.get(evento.agente);
        const item = document.createElement('li');
        item.className = 'vivo__evento';
        const punto = document.createElement('span');
        punto.className = 'punto';
        punto.style.background = `var(${agente ? agente.token : '--color-muted'})`;
        const texto = document.createElement('span');
        texto.textContent = String(evento.texto ?? '');
        const meta = document.createElement('span');
        meta.className = 'vivo__meta';
        meta.dataset.momento = String(evento.momento ?? '');
        meta.textContent = `${agente ? agente.nombre : String(evento.agente ?? '')} · ${hace(evento.momento)}`;
        item.append(punto, texto, meta);
        lista.append(item);
    });
}

function elegirPiso(id) {
    estado.piso = id;
    estado.agente = null;
    estado.proyecto = null;
    selector?.marcar(id);
    escena?.verPiso(id);
    pintarPanel();
}

function elegirAgente(id) {
    if (id) {
        const suyos = pisosDelAgente(id, estado.proyectos, PISOS, porId);
        if (!suyos.includes(estado.piso)) {
            const ocupado = pisoDelEstado(id, estado.agentes.get(id), estado.proyectos, PISOS);
            const destino = suyos.includes(ocupado) ? ocupado : suyos[0];
            if (destino) elegirPiso(destino);
        }
    }
    estado.agente = id;
    panel?.marcarAgente(id);
    escena?.seleccionar(id);
}

function elegirProyecto(id) {
    const proyecto = estado.proyectos.find((p) => p.id === id);
    if (proyecto && pisoDeProyecto(proyecto, PISOS) !== estado.piso) elegirPiso(pisoDeProyecto(proyecto, PISOS));
    estado.proyecto = id;
    panel?.marcarProyecto(id);
    escena?.resaltar(proyecto ? proyecto.tareas.map((t) => t.agente) : null, id);
}

function marcarConexion(texto, conectado) {
    const nodo = $('conexion');
    nodo.textContent = texto;
    nodo.classList.toggle('is-conectado', conectado);
}

async function conectar() {
    const db = await window.claude?.use?.('db');
    if (!db) {
        marcarConexion('Sin conexión en vivo: ábrelo en claude.ai', false);
        return;
    }

    let pendientes = 3;
    const aviso = setTimeout(() => marcarConexion('Conectando… los datos pueden no estar al día', false), 10000);
    const listo = (snap) => {
        if (snap.metadata.fromCache) return;
        pendientes -= 1;
        if (pendientes <= 0) {
            clearTimeout(aviso);
            marcarConexion('En vivo', true);
        }
    };
    const fallo = () => {
        clearTimeout(aviso);
        marcarConexion('Se perdió la conexión en vivo; recarga la página', false);
    };

    db.collection('agentes').onSnapshot((snap) => {
        estado.agentes = new Map(snap.docs.map((d) => [d.id, d.data()]));
        pintarEscena();
        pintarResumen();
        listo(snap);
    }, fallo);

    db.collection('proyectos').orderBy('orden', 'desc').onSnapshot((snap) => {
        estado.proyectos = snap.docs.map((d) => ({ id: d.id, tareas: [], ...d.data() }))
            .map((p) => ({ ...p, tareas: Array.isArray(p.tareas) ? p.tareas : [] }));
        pintarPanel();
        pintarEscena();
        pintarResumen();
        if (estado.proyecto) elegirProyecto(estado.proyecto);
        listo(snap);
    }, fallo);

    db.collection('actividad').orderBy('momento', 'desc').limit(40).onSnapshot((snap) => {
        estado.actividad = snap.docs.map((d) => d.data());
        pintarActividad();
        listo(snap);
    }, fallo);
}

function iniciar() {
    selector = crearSelectorPisos({ raiz: $('pisos'), pisos: PISOS, alElegir: elegirPiso });
    selector.marcar(null);
    pintarPanel();
    pintarActividad();
    escena = crearEscena({
        lienzo: $('lienzo'),
        capaEtiquetas: $('etiquetas'),
        agentes: AGENTES,
        departamentos: DEPARTAMENTOS,
        pisos: PISOS,
        alSeleccionar: (id) => elegirAgente(id === estado.agente ? null : id),
        alElegirPiso: elegirPiso,
    });
    if (!escena) $('aviso').hidden = false;
    else {
        pintarEscena();
        document.fonts.ready.then(pintarEscena);
    }

    // Solo refresca los "hace X min" de la lista; no escribe nada.
    setInterval(() => {
        document.querySelectorAll('.vivo__meta[data-momento]').forEach((meta) => {
            const [nombre] = meta.textContent.split(' · ');
            meta.textContent = `${nombre} · ${hace(meta.dataset.momento)}`;
        });
    }, 30000);

    document.addEventListener('keydown', (evento) => {
        if (evento.key !== 'Escape') return;
        if (estado.agente || estado.proyecto) {
            elegirAgente(null);
            elegirProyecto(null);
        } else if (estado.piso) {
            elegirPiso(null);
        }
    });

    conectar();
}

iniciar();
