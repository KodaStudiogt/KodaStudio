/**
 * oficina/js/escena.js
 * La empresa Koda Studio en 3D.
 *
 * Planta (x a lo ancho, z hacia la cámara):
 *   - Oficina central (Claude) al fondo, en el centro.
 *   - Sala de juntas en el centro, con el tablero de tareas en su pared del fondo.
 *   - Cuatro departamentos, uno por proyecto activo: dos a cada lado.
 *   - Pasillos entre salas y recepción al frente.
 * Cada agente camina a su destino: trabajando, a un escritorio del
 * departamento de su proyecto; libre, a su silla de la sala de juntas.
 * Estilo plano (flat shading, sin sombras) según documentacion/DESIGN.md.
 */

import {
    BoxGeometry,
    CanvasTexture,
    Color,
    ConeGeometry,
    CylinderGeometry,
    DirectionalLight,
    Group,
    HemisphereLight,
    Mesh,
    MeshBasicMaterial,
    MeshLambertMaterial,
    PerspectiveCamera,
    PlaneGeometry,
    Raycaster,
    RingGeometry,
    Scene,
    SphereGeometry,
    SRGBColorSpace,
    Vector2,
    Vector3,
    WebGLRenderer,
} from '../vendor/three/three.module.min.js';

import { leerToken } from './colores.js';
import { crearCamaraOrbital } from './camara.js';

/* ============ Planta del edificio ============ */
const ALTO_MURO = 3.2;
const ALTO_TABIQUE = 1.1;
const Z_VESTIBULO = 7.5; // pasillo frontal que une los dos lados
const X_PASILLO = 5.25; // pasillos verticales a cada lado de la sala de juntas

const DEPARTAMENTOS = [
    { x0: -15, x1: -6, z0: -11, z1: -0.15, puerta: { x: -6, z: -5.5 } },
    { x0: -15, x1: -6, z0: 0.15, z1: 11, puerta: { x: -6, z: 5.5 } },
    { x0: 6, x1: 15, z0: -11, z1: -0.15, puerta: { x: 6, z: -5.5 } },
    { x0: 6, x1: 15, z0: 0.15, z1: 11, puerta: { x: 6, z: 5.5 } },
].map((d, indice) => {
    const cx = (d.x0 + d.x1) / 2;
    const cz = (d.z0 + d.z1) / 2;
    const lado = Math.sign(d.puerta.x);
    const escritorios = [];
    [-1.6, 2.4].forEach((dz) => [-3, 0, 3].forEach((dx) => escritorios.push({ x: cx + dx, z: cz + dz })));
    return {
        ...d,
        indice,
        centro: { x: cx, z: cz },
        escritorios,
        interior: { x: d.puerta.x - lado * 1, z: d.puerta.z },
        pasillo: { x: lado * X_PASILLO, z: d.puerta.z },
    };
});

const SALA = {
    x0: -4.5, x1: 4.5, z0: -3, z1: 4.5,
    mesa: { x: 0, z: 1 },
    puertas: [{ x: -4.5, z: 0.75 }, { x: 4.5, z: 0.75 }],
};
// Diez sillas alrededor de la mesa: cinco por lado.
SALA.sillas = [];
[-2.4, -1.2, 0, 1.2, 2.4].forEach((dx) => {
    SALA.sillas.push({ x: dx, z: SALA.mesa.z - 1.25, giro: 0 });
    SALA.sillas.push({ x: dx, z: SALA.mesa.z + 1.25, giro: Math.PI });
});

const CENTRAL = { x0: -4, x1: 4, z0: -11, z1: -5, puesto: { x: 0, z: -8.6 } };

/* ============ Ayudas de geometría ============ */
function material(token, extra = {}) {
    return new MeshLambertMaterial({ color: new Color(leerToken(token)), flatShading: true, ...extra });
}

function caja(ancho, alto, fondo, mat, x = 0, y = 0, z = 0) {
    const malla = new Mesh(new BoxGeometry(ancho, alto, fondo), mat);
    malla.position.set(x, y, z);
    return malla;
}

/** Muro recto entre dos puntos alineados con un eje, con huecos de puerta. */
function muro(grupo, mat, { x0, z0, x1, z1, alto, grosor = 0.16, huecos = [], ancho = 1.7 }) {
    const enX = z0 === z1;
    const inicio = enX ? x0 : z0;
    const fin = enX ? x1 : z1;
    const cortes = [inicio, ...huecos.flatMap((h) => [h - ancho / 2, h + ancho / 2]), fin];
    for (let i = 0; i < cortes.length; i += 2) {
        const a = cortes[i];
        const b = cortes[i + 1];
        if (b - a < 0.05) continue;
        const medio = (a + b) / 2;
        grupo.add(enX
            ? caja(b - a, alto, grosor, mat, medio, alto / 2, z0)
            : caja(grosor, alto, b - a, mat, x0, alto / 2, medio));
    }
}

function lienzoTextura(ancho, alto) {
    const lienzo = document.createElement('canvas');
    lienzo.width = ancho;
    lienzo.height = alto;
    const textura = new CanvasTexture(lienzo);
    textura.colorSpace = SRGBColorSpace;
    return { lienzo, textura };
}

function recortar(ctx, texto, anchoMax) {
    if (ctx.measureText(texto).width <= anchoMax) return texto;
    let corto = texto;
    while (corto.length > 1 && ctx.measureText(`${corto}…`).width > anchoMax) corto = corto.slice(0, -1);
    return `${corto.trimEnd()}…`;
}

/* ============ Mobiliario ============ */
function construirEscritorio(mats, x, z) {
    const grupo = new Group();
    grupo.add(caja(2.2, 0.08, 1.0, mats.madera, 0, 0.76, 0));
    [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([px, pz]) => grupo.add(caja(0.08, 0.72, 0.08, mats.patas, px, 0.36, pz)));
    grupo.add(caja(2.1, 0.36, 0.04, mats.patas, 0, 0.52, 0.46));
    grupo.add(caja(0.7, 0.03, 0.46, mats.oscuro, 0, 0.815, -0.05));
    const pantallaMat = new MeshBasicMaterial({ color: new Color(leerToken('--color-charcoal')) });
    const tapa = new Group();
    tapa.add(caja(0.7, 0.46, 0.03, mats.oscuro, 0, 0.23, 0));
    const pantalla = new Mesh(new PlaneGeometry(0.62, 0.38), pantallaMat);
    pantalla.position.set(0, 0.23, -0.02);
    pantalla.rotation.y = Math.PI;
    tapa.add(pantalla);
    tapa.position.set(0, 0.83, 0.18);
    tapa.rotation.x = 0.28;
    grupo.add(tapa);
    grupo.add(caja(0.6, 0.08, 0.56, mats.silla, 0, 0.48, -0.85));
    grupo.add(caja(0.6, 0.72, 0.08, mats.silla, 0, 0.88, -1.15));
    grupo.position.set(x, 0, z);
    return { grupo, pantallaMat };
}

function construirPlanta(grupo, mats, x, z, alto = 1.5) {
    const planta = new Group();
    planta.add(caja(0.55, 0.55, 0.55, mats.maceta, 0, 0.275, 0));
    const copa = new Mesh(new ConeGeometry(0.5, alto, 6), mats.hojas);
    copa.position.y = 0.55 + alto / 2;
    planta.add(copa);
    planta.position.set(x, 0, z);
    grupo.add(planta);
}

function construirEdificio(escena) {
    const mats = {
        suelo: material('--color-linen-dark'),
        pared: material('--color-linen'),
        tabique: material('--color-plum-light'),
        zocalo: material('--color-plum'),
        madera: material('--color-bronze-light'),
        patas: material('--color-bronze-dark'),
        oscuro: material('--color-charcoal'),
        silla: material('--color-plum'),
        maceta: material('--color-bronze-dark'),
        hojas: material('--color-agente-backend'),
        alfombra: material('--color-linen-light'),
        vidrio: new MeshLambertMaterial({ color: new Color(leerToken('--color-bronze-light')), transparent: true, opacity: 0.35 }),
        claude: material('--color-agente-claude'),
    };
    const edificio = new Group();
    escena.add(edificio);

    // Suelo y muros exteriores (fondo e izquierda, a toda altura).
    edificio.add(caja(30, 0.2, 22, mats.suelo, 0, -0.1, 0));
    muro(edificio, mats.pared, { x0: -15, z0: -11, x1: 15, z1: -11, alto: ALTO_MURO, grosor: 0.2 });
    muro(edificio, mats.pared, { x0: -15, z0: -11, x1: -15, z1: 11, alto: ALTO_MURO, grosor: 0.2 });
    edificio.add(caja(30, 0.6, 0.24, mats.zocalo, 0, 0.3, -10.98));
    edificio.add(caja(0.24, 0.6, 22, mats.zocalo, -14.98, 0.3, 0));

    // Departamentos: tabiques bajos con puerta hacia el pasillo.
    const alfombras = [];
    DEPARTAMENTOS.forEach((d) => {
        muro(edificio, mats.tabique, { x0: d.puerta.x, z0: d.z0, x1: d.puerta.x, z1: d.z1, alto: ALTO_TABIQUE, huecos: [d.puerta.z] });
        const alfombra = caja(d.x1 - d.x0 - 1.2, 0.02, d.z1 - d.z0 - 1.2, mats.alfombra.clone(), d.centro.x, 0.01, d.centro.z);
        edificio.add(alfombra);
        alfombras.push(alfombra);
    });
    muro(edificio, mats.tabique, { x0: -15, z0: 0, x1: -6, z1: 0, alto: ALTO_TABIQUE });
    muro(edificio, mats.tabique, { x0: 6, z0: 0, x1: 15, z1: 0, alto: ALTO_TABIQUE });
    muro(edificio, mats.tabique, { x0: 15, z0: -11, x1: 15, z1: 11, alto: ALTO_TABIQUE });

    const escritorios = DEPARTAMENTOS.map((d) => d.escritorios.map((e) => {
        const escritorio = construirEscritorio(mats, e.x, e.z);
        edificio.add(escritorio.grupo);
        return escritorio;
    }));

    // Sala de juntas: muro alto al fondo (tablero), tabiques bajos y mesa larga.
    muro(edificio, mats.pared, { x0: SALA.x0, z0: SALA.z0, x1: SALA.x1, z1: SALA.z0, alto: 2.7, grosor: 0.2 });
    muro(edificio, mats.tabique, { x0: SALA.x0, z0: SALA.z0, x1: SALA.x0, z1: SALA.z1, alto: ALTO_TABIQUE, huecos: [SALA.puertas[0].z] });
    muro(edificio, mats.tabique, { x0: SALA.x1, z0: SALA.z0, x1: SALA.x1, z1: SALA.z1, alto: ALTO_TABIQUE, huecos: [SALA.puertas[1].z] });
    muro(edificio, mats.tabique, { x0: SALA.x0, z0: SALA.z1, x1: SALA.x1, z1: SALA.z1, alto: ALTO_TABIQUE });
    edificio.add(caja(8.2, 0.02, 6.8, mats.alfombra, 0, 0.01, 0.75));
    edificio.add(caja(6.4, 0.1, 1.7, mats.madera, SALA.mesa.x, 0.76, SALA.mesa.z));
    [[-2.9, -0.6], [2.9, -0.6], [-2.9, 0.6], [2.9, 0.6]].forEach(([dx, dz]) => edificio.add(caja(0.12, 0.72, 0.12, mats.patas, dx, 0.36, SALA.mesa.z + dz)));
    SALA.sillas.forEach((s) => {
        const atras = s.giro === 0 ? -0.32 : 0.32;
        edificio.add(caja(0.56, 0.08, 0.52, mats.silla, s.x, 0.48, s.z));
        edificio.add(caja(0.56, 0.7, 0.08, mats.silla, s.x, 0.86, s.z + atras));
    });

    // Tablero de tareas en la pared del fondo de la sala de juntas.
    const tablero = lienzoTextura(1800, 760);
    edificio.add(caja(8.3, 2.2, 0.08, mats.zocalo, 0, 1.55, SALA.z0 + 0.14));
    const pantallaTablero = new Mesh(new PlaneGeometry(8.1, 2.05), new MeshBasicMaterial({ map: tablero.textura }));
    pantallaTablero.position.set(0, 1.55, SALA.z0 + 0.19);
    edificio.add(pantallaTablero);

    // Oficina central: frente de vidrio, mesa en L y pantallas.
    muro(edificio, mats.tabique, { x0: CENTRAL.x0, z0: CENTRAL.z1, x1: CENTRAL.x1, z1: CENTRAL.z1, alto: 0.7, huecos: [0] });
    muro(edificio, mats.vidrio, { x0: CENTRAL.x0, z0: CENTRAL.z1, x1: CENTRAL.x1, z1: CENTRAL.z1, alto: 2.4, grosor: 0.05, huecos: [0] });
    muro(edificio, mats.tabique, { x0: CENTRAL.x0, z0: CENTRAL.z0, x1: CENTRAL.x0, z1: CENTRAL.z1, alto: 2.4 });
    muro(edificio, mats.tabique, { x0: CENTRAL.x1, z0: CENTRAL.z0, x1: CENTRAL.x1, z1: CENTRAL.z1, alto: 2.4 });
    edificio.add(caja(7.6, 0.02, 5.6, mats.claude, 0, 0.012, -8));
    edificio.add(caja(3.2, 0.1, 1.2, mats.madera, 0, 0.8, -7.7));
    edificio.add(caja(1.1, 0.1, 2.0, mats.madera, 2.15, 0.8, -8.1));
    edificio.add(caja(3.1, 0.7, 1.1, mats.patas, 0, 0.4, -7.7));
    [-0.9, 0, 0.9].forEach((dx, i) => {
        const monitor = caja(0.8, 0.5, 0.05, mats.oscuro, dx, 1.2, -7.55);
        monitor.rotation.y = (i - 1) * -0.25;
        edificio.add(monitor);
    });
    edificio.add(caja(0.7, 0.08, 0.66, mats.silla, 0, 0.5, -8.6));
    edificio.add(caja(0.7, 0.9, 0.1, mats.silla, 0, 0.95, -8.95));
    edificio.add(caja(2.4, 0.45, 0.8, mats.zocalo, -2.4, 0.22, -10.3)); // sofá
    edificio.add(caja(2.4, 0.6, 0.2, mats.zocalo, -2.4, 0.55, -10.65));

    // Recepción.
    edificio.add(caja(3.2, 1.0, 0.8, mats.zocalo, 0, 0.5, 9.2));
    edificio.add(caja(3.4, 0.06, 1.0, mats.madera, 0, 1.03, 9.2));

    [[-14, -10], [14, -10], [-14, 10], [14, 10], [-5.4, -10.2], [5.4, -10.2], [-3.6, 8.6], [3.6, 8.6], [-5.4, 4.2], [5.4, 4.2]]
        .forEach(([x, z]) => construirPlanta(edificio, mats, x, z));

    return { tablero, alfombras, escritorios };
}

/* ============ Tablero ============ */
function dibujarTablero({ lienzo, textura }, proyectos, porId) {
    const ctx = lienzo.getContext('2d');
    const { width: w, height: h } = lienzo;
    ctx.fillStyle = leerToken('--color-plum-dark');
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = leerToken('--color-bronze-light');
    ctx.font = '500 30px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('TABLERO DE TAREAS · KODA STUDIO', w / 2, 58);

    const tareas = proyectos
        .filter((p) => p.estado === 'activo')
        .flatMap((p) => p.tareas.map((t) => ({ ...t, proyecto: p.nombre })));
    const columnas = [['pendiente', 'Pendiente'], ['en-curso', 'En curso'], ['hecho', 'Hecho']];
    const margen = 40;
    const anchoCol = (w - margen * 4) / 3;
    const max = 8;

    columnas.forEach(([clave, titulo], i) => {
        const x = margen + i * (anchoCol + margen);
        const lista = tareas.filter((t) => t.estado === clave);
        ctx.textAlign = 'left';
        ctx.fillStyle = leerToken('--color-linen');
        ctx.font = '700 40px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(titulo, x, 128);
        ctx.fillStyle = leerToken('--color-bronze-light');
        ctx.font = '500 28px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(String(lista.length), x + anchoCol, 128);
        ctx.fillStyle = leerToken('--color-plum-light');
        ctx.fillRect(x, 146, anchoCol, 3);

        ctx.textAlign = 'left';
        lista.slice(0, max).forEach((tarea, j) => {
            const y = 168 + j * 66;
            const agente = porId.get(tarea.agente);
            ctx.fillStyle = leerToken('--color-plum');
            ctx.fillRect(x, y, anchoCol, 58);
            ctx.fillStyle = leerToken(agente ? agente.token : '--color-muted');
            ctx.fillRect(x, y, 10, 58);
            ctx.fillStyle = leerToken('--color-linen');
            ctx.font = '500 25px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(recortar(ctx, String(tarea.titulo), anchoCol - 40), x + 26, y + 26);
            ctx.fillStyle = leerToken('--color-bronze-light');
            ctx.font = '400 19px "JetBrains Mono", monospace';
            ctx.fillText(recortar(ctx, `${agente ? agente.nombre : tarea.agente} · ${tarea.proyecto}`.toUpperCase(), anchoCol - 40), x + 26, y + 49);
        });
        if (lista.length > max) {
            ctx.fillStyle = leerToken('--color-bronze-light');
            ctx.font = '500 22px "JetBrains Mono", monospace';
            ctx.fillText(`+${lista.length - max} MÁS`, x + 26, 168 + max * 66 + 24);
        }
    });
    if (tareas.length === 0) {
        ctx.textAlign = 'center';
        ctx.fillStyle = leerToken('--color-linen');
        ctx.font = '700 48px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Sin tareas: todo el equipo libre', w / 2, h / 2 + 40);
    }
    textura.needsUpdate = true;
}

/* ============ Robot ============ */
function construirRobot(agente) {
    const colorAgente = new Color(leerToken(agente.token));
    const cuerpoMat = new MeshLambertMaterial({ color: colorAgente, flatShading: true });
    const cabezaMat = material('--color-linen-light');
    const visorMat = material('--color-plum-dark');
    const brilloMat = new MeshBasicMaterial({ color: colorAgente });

    const robot = new Group();
    const piernaIzq = caja(0.13, 0.5, 0.13, visorMat, -0.13, 0.25, 0);
    const piernaDer = caja(0.13, 0.5, 0.13, visorMat, 0.13, 0.25, 0);
    robot.add(piernaIzq, piernaDer);
    const torso = new Mesh(new CylinderGeometry(0.27, 0.33, 0.62, 8), cuerpoMat);
    torso.position.y = 0.86;
    robot.add(torso);

    const cabeza = new Group();
    cabeza.position.y = 1.42;
    cabeza.add(caja(0.54, 0.44, 0.46, cabezaMat));
    cabeza.add(caja(0.44, 0.18, 0.02, visorMat, 0, 0.02, 0.235));
    cabeza.add(caja(0.08, 0.06, 0.02, brilloMat, -0.1, 0.03, 0.25));
    cabeza.add(caja(0.08, 0.06, 0.02, brilloMat, 0.1, 0.03, 0.25));
    cabeza.add(caja(0.06, 0.16, 0.16, cuerpoMat, -0.3, 0, 0));
    cabeza.add(caja(0.06, 0.16, 0.16, cuerpoMat, 0.3, 0, 0));
    const antena = new Mesh(new CylinderGeometry(0.015, 0.015, 0.22, 6), visorMat);
    antena.position.y = 0.33;
    cabeza.add(antena);
    const luz = new Mesh(new SphereGeometry(0.06, 10, 8), brilloMat);
    luz.position.y = 0.46;
    cabeza.add(luz);
    robot.add(cabeza);

    const brazoIzq = caja(0.12, 0.12, 0.5, cuerpoMat, -0.34, 0.9, 0.2);
    const brazoDer = caja(0.12, 0.12, 0.5, cuerpoMat, 0.34, 0.9, 0.2);
    robot.add(brazoIzq, brazoDer);

    const aro = new Mesh(
        new RingGeometry(0.75, 0.86, 40),
        new MeshBasicMaterial({ color: colorAgente, transparent: true, opacity: 0.9 }),
    );
    aro.rotation.x = -Math.PI / 2;
    aro.position.y = 0.04;
    aro.visible = false;
    robot.add(aro);

    if (agente.zona === 'central') robot.scale.setScalar(1.15);
    robot.traverse((objeto) => { objeto.userData.agenteId = agente.id; });

    return {
        grupo: robot,
        cabeza,
        luz,
        brazoIzq,
        brazoDer,
        piernaIzq,
        piernaDer,
        aro,
        fase: Math.random() * Math.PI * 2,
        trabajando: false,
        bloqueado: false,
        ruta: [],
        giroFinal: 0,
        lugar: null,
    };
}

/* ============ Lugares y rutas ============ */
function rutaEntre(desde, hasta) {
    if (desde.sala === hasta.sala) return [hasta.punto];
    const puntos = [...desde.salida];
    const ladoA = Math.sign(desde.salida.at(-1)?.x ?? 0);
    const ladoB = Math.sign(hasta.entrada[0]?.x ?? 0);
    if (ladoA && ladoB && ladoA !== ladoB) {
        puntos.push({ x: ladoA * X_PASILLO, z: Z_VESTIBULO }, { x: ladoB * X_PASILLO, z: Z_VESTIBULO });
    }
    return [...puntos, ...hasta.entrada, hasta.punto];
}

function lugarSala(indice) {
    const silla = SALA.sillas[indice % SALA.sillas.length];
    const puerta = silla.x <= 0 ? SALA.puertas[0] : SALA.puertas[1];
    const lado = Math.sign(puerta.x);
    const tramo = [{ x: puerta.x - lado * 0.9, z: puerta.z }, { x: lado * X_PASILLO, z: puerta.z }];
    return {
        clave: `sala-${indice}`,
        sala: 'sala',
        punto: { x: silla.x, z: silla.z + (silla.giro === 0 ? -0.15 : 0.15) },
        giro: silla.giro,
        entrada: [...tramo].reverse(),
        salida: tramo,
    };
}

function lugarDepartamento(dep, escritorio) {
    const e = dep.escritorios[escritorio];
    const interior = { x: dep.interior.x, z: dep.interior.z };
    return {
        clave: `dep-${dep.indice}-${escritorio}`,
        sala: `dep-${dep.indice}`,
        punto: { x: e.x, z: e.z - 0.85 },
        giro: 0,
        entrada: [dep.pasillo, interior],
        salida: [interior, dep.pasillo],
    };
}

const LUGAR_CENTRAL = { clave: 'central', sala: 'central', punto: CENTRAL.puesto, giro: 0, entrada: [], salida: [] };

/* ============ Escena ============ */
export function crearEscena({ lienzo, capaEtiquetas, agentes, alSeleccionar }) {
    let renderizador;
    try {
        renderizador = new WebGLRenderer({ canvas: lienzo, antialias: true });
    } catch {
        return null;
    }
    renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    const escena = new Scene();
    escena.background = new Color(leerToken('--color-plum'));
    escena.add(new HemisphereLight(new Color(leerToken('--color-linen-light')), new Color(leerToken('--color-plum')), 2.2));
    const sol = new DirectionalLight(new Color(leerToken('--color-linen-light')), 1.6);
    sol.position.set(-8, 16, 10);
    escena.add(sol);

    const camara = new PerspectiveCamera(38, 1, 0.1, 300);
    const edificio = construirEdificio(escena);
    const porId = new Map(agentes.map((a) => [a.id, a]));
    const colorAlfombra = new Color(leerToken('--color-linen-light'));
    const colorResalte = new Color(leerToken('--color-bronze-light'));

    // Etiquetas de las salas.
    const etiquetasSala = new Map();
    const crearEtiquetaSala = (clave, texto, x, z) => {
        const nodo = document.createElement('span');
        nodo.className = 'etiqueta etiqueta--sala';
        nodo.textContent = texto;
        capaEtiquetas.append(nodo);
        etiquetasSala.set(clave, { nodo, punto: new Vector3(x, 2.6, z) });
    };
    crearEtiquetaSala('central', 'Oficina central', 0, -10.6);
    crearEtiquetaSala('sala', 'Sala de juntas', 0, 4.4);
    crearEtiquetaSala('recepcion', 'Recepción', 0, 10.2);
    DEPARTAMENTOS.forEach((d) => crearEtiquetaSala(`dep-${d.indice}`, 'Departamento libre', d.centro.x, d.z0 + 0.8));

    // Robots y sus etiquetas.
    const robots = new Map();
    const etiquetas = new Map();
    agentes.forEach((agente) => {
        const robot = construirRobot(agente);
        robots.set(agente.id, robot);
        escena.add(robot.grupo);

        const etiqueta = document.createElement('span');
        etiqueta.className = 'etiqueta';
        const punto = document.createElement('span');
        punto.className = 'etiqueta__punto';
        punto.style.background = `var(${agente.token})`;
        const actividad = document.createElement('span');
        actividad.className = 'etiqueta__actividad';
        actividad.hidden = true;
        const nombre = document.createElement('span');
        nombre.className = 'etiqueta__nombre';
        nombre.textContent = agente.nombre;
        etiqueta.append(punto, nombre, actividad);
        etiqueta.title = agente.nombre;
        capaEtiquetas.append(etiqueta);
        etiquetas.set(agente.id, etiqueta);
    });

    const raycaster = new Raycaster();
    const puntero = new Vector2();
    const grupos = [...robots.values()].map((r) => r.grupo);

    function agenteEn(evento) {
        const rect = lienzo.getBoundingClientRect();
        puntero.set(
            ((evento.clientX - rect.left) / rect.width) * 2 - 1,
            -((evento.clientY - rect.top) / rect.height) * 2 + 1,
        );
        raycaster.setFromCamera(puntero, camara);
        const [impacto] = raycaster.intersectObjects(grupos, true);
        return impacto ? impacto.object.userData.agenteId : null;
    }

    const orbita = crearCamaraOrbital(camara, lienzo, {
        alHacerClic: (evento) => alSeleccionar(agenteEn(evento)),
    });

    lienzo.addEventListener('pointermove', (evento) => {
        if (evento.buttons) return;
        lienzo.classList.toggle('is-sobre-agente', Boolean(agenteEn(evento)));
    });

    function ajustarTamano() {
        const { clientWidth: ancho, clientHeight: alto } = lienzo.parentElement;
        renderizador.setSize(ancho, alto, false);
        camara.aspect = ancho / alto;
        camara.updateProjectionMatrix();
        orbita.ajustarAspecto(camara.aspect);
    }
    new ResizeObserver(ajustarTamano).observe(lienzo.parentElement);
    ajustarTamano();

    /* ----- Destinos ----- */
    function moverA(robot, lugar, inmediato) {
        if (robot.lugar && robot.lugar.clave === lugar.clave) return;
        robot.giroFinal = lugar.giro;
        if (inmediato || !robot.lugar || reducirMovimiento.matches) {
            robot.grupo.position.set(lugar.punto.x, 0, lugar.punto.z);
            robot.grupo.rotation.y = lugar.giro;
            robot.ruta = [];
        } else {
            robot.ruta = rutaEntre(robot.lugar, lugar).map((p) => ({ ...p }));
        }
        robot.lugar = lugar;
    }

    let primeraVez = true;
    let departamentoDe = new Map(); // id de proyecto → índice de departamento

    function actualizar({ estados, proyectos }) {
        const activos = proyectos.filter((p) => p.estado === 'activo').slice(0, DEPARTAMENTOS.length);
        departamentoDe = new Map(activos.map((p, i) => [p.id, i]));
        DEPARTAMENTOS.forEach((d) => {
            const proyecto = activos[d.indice];
            etiquetasSala.get(`dep-${d.indice}`).nodo.textContent = proyecto ? `Depto. ${proyecto.nombre}` : 'Departamento libre';
        });

        // El bocadillo se ve en quien hizo algo lo último (además del seleccionado).
        let ultimo = null;
        estados.forEach((datos, id) => {
            if (datos.estado === 'disponible' || !datos.actividad) return;
            if (!ultimo || String(datos.actualizado ?? '') > String(estados.get(ultimo).actualizado ?? '')) ultimo = id;
        });
        etiquetas.forEach((etiqueta, id) => etiqueta.classList.toggle('is-destacada', id === ultimo));

        const delEquipo = agentes.filter((a) => a.zona !== 'central');
        const ocupados = new Map(); // índice de departamento → escritorios usados
        const ocupacion = new Map(); // "dep-escritorio" → id de agente

        agentes.forEach((agente) => {
            const robot = robots.get(agente.id);
            const datos = estados.get(agente.id) || {};
            robot.trabajando = datos.estado === 'trabajando';
            robot.bloqueado = datos.estado === 'bloqueado';

            const etiqueta = etiquetas.get(agente.id);
            etiqueta.classList.toggle('is-trabajando', robot.trabajando);
            etiqueta.classList.toggle('is-bloqueado', robot.bloqueado);
            const actividad = etiqueta.querySelector('.etiqueta__actividad');
            const texto = datos.actividad && datos.estado !== 'disponible'
                ? `${robot.bloqueado ? 'Bloqueado: ' : ''}${datos.actividad}`
                : '';
            actividad.textContent = String(texto);
            actividad.hidden = !texto;

            if (agente.zona === 'central') {
                moverA(robot, LUGAR_CENTRAL, true);
                return;
            }
            const indiceDep = departamentoDe.get(datos.proyecto);
            if ((robot.trabajando || robot.bloqueado) && indiceDep !== undefined) {
                const usados = ocupados.get(indiceDep) ?? 0;
                if (usados < DEPARTAMENTOS[indiceDep].escritorios.length) {
                    ocupados.set(indiceDep, usados + 1);
                    ocupacion.set(`${indiceDep}-${usados}`, agente.id);
                    moverA(robot, lugarDepartamento(DEPARTAMENTOS[indiceDep], usados), primeraVez);
                    return;
                }
            }
            moverA(robot, lugarSala(delEquipo.indexOf(agente)), primeraVez);
        });

        // Pantallas de los escritorios: con el color de quien se sienta y encendidas si trabaja.
        edificio.escritorios.forEach((lista, d) => lista.forEach((escritorio, e) => {
            const id = ocupacion.get(`${d}-${e}`);
            escritorio.colorBase = new Color(leerToken(id ? porId.get(id).token : '--color-charcoal'));
            escritorio.encendida = Boolean(id && robots.get(id).trabajando);
        }));

        dibujarTablero(edificio.tablero, proyectos, porId);
        primeraVez = false;
        pintarSeleccion();
    }

    /* ----- Selección ----- */
    let seleccionado = null;
    let resaltados = null;

    function pintarSeleccion() {
        robots.forEach((robot, id) => {
            const marcado = id === seleccionado || Boolean(resaltados && resaltados.has(id));
            robot.aro.visible = marcado;
            robot.aro.material.opacity = id === seleccionado ? 0.95 : 0.55;
            const etiqueta = etiquetas.get(id);
            etiqueta.classList.toggle('is-seleccionada', id === seleccionado);
            etiqueta.classList.toggle('is-atenuada', Boolean(resaltados) && !resaltados.has(id) && id !== seleccionado);
            // En la sala de juntas, solo un punto de color: el nombre al seleccionarlo.
            const enSala = robot.lugar?.sala === 'sala';
            etiqueta.classList.toggle('is-compacta', enSala && id !== seleccionado && !(resaltados && resaltados.has(id)));
        });
    }

    /* ----- Bucle ----- */
    const posicion = new Vector3();
    function colocar(nodo, punto3d) {
        posicion.copy(punto3d).project(camara);
        if (posicion.z > 1) {
            nodo.hidden = true;
            return;
        }
        nodo.hidden = false;
        const x = ((posicion.x + 1) / 2) * lienzo.clientWidth;
        const y = ((1 - posicion.y) / 2) * lienzo.clientHeight;
        nodo.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
    }

    const cabezaMundo = new Vector3();
    let anterior = performance.now();
    function animar(ms) {
        const dt = Math.min(0.05, Math.max(0, (ms - anterior) / 1000));
        anterior = ms;
        const t = ms / 1000;
        const quieto = reducirMovimiento.matches;

        robots.forEach((r) => {
            const caminando = r.ruta.length > 0;
            if (caminando) {
                const destino = r.ruta[0];
                const dx = destino.x - r.grupo.position.x;
                const dz = destino.z - r.grupo.position.z;
                const distancia = Math.hypot(dx, dz);
                const paso = 2.6 * dt;
                if (distancia <= paso) {
                    r.grupo.position.x = destino.x;
                    r.grupo.position.z = destino.z;
                    r.ruta.shift();
                } else {
                    r.grupo.position.x += (dx / distancia) * paso;
                    r.grupo.position.z += (dz / distancia) * paso;
                    r.grupo.rotation.y = Math.atan2(dx, dz);
                }
            } else {
                const diferencia = Math.atan2(Math.sin(r.giroFinal - r.grupo.rotation.y), Math.cos(r.giroFinal - r.grupo.rotation.y));
                r.grupo.rotation.y += diferencia * Math.min(1, dt * 6);
            }

            const zancada = caminando && !quieto ? Math.sin(t * 11 + r.fase) * 0.45 : 0;
            r.piernaIzq.rotation.x = zancada;
            r.piernaDer.rotation.x = -zancada;
            r.grupo.position.y = caminando && !quieto ? Math.abs(Math.sin(t * 11 + r.fase)) * 0.05 : 0;

            const teclea = r.trabajando && !caminando && !quieto;
            r.brazoIzq.rotation.x = -zancada * 0.6;
            r.brazoDer.rotation.x = zancada * 0.6;
            r.brazoIzq.position.z = 0.2 + (teclea ? Math.sin(t * 14 + r.fase) * 0.035 : 0);
            r.brazoDer.position.z = 0.2 + (teclea ? Math.sin(t * 14 + r.fase + Math.PI) * 0.035 : 0);
            r.cabeza.position.y = 1.42 + (quieto ? 0 : Math.sin(t * 1.6 + r.fase) * 0.02);
            r.cabeza.rotation.y = quieto || caminando ? 0 : Math.sin(t * 0.5 + r.fase) * (r.trabajando ? 0.08 : 0.35);
            const pulso = teclea ? 0.75 + Math.sin(t * 5 + r.fase) * 0.25 : 0.7;
            r.luz.scale.setScalar(r.bloqueado && !quieto ? 0.5 + Math.abs(Math.sin(t * 3)) * 0.6 : pulso);
        });

        edificio.escritorios.forEach((lista) => lista.forEach((e, i) => {
            if (!e.colorBase) return;
            const brillo = e.encendida ? 0.85 + (quieto ? 0 : Math.sin(t * 9 + i) * 0.1) : 0.3;
            e.pantallaMat.color.copy(e.colorBase).multiplyScalar(brillo);
        }));

        orbita.actualizar(quieto ? 1 : 0.12);
        renderizador.render(escena, camara);

        robots.forEach((r, id) => {
            r.cabeza.getWorldPosition(cabezaMundo);
            cabezaMundo.y += 0.75;
            colocar(etiquetas.get(id), cabezaMundo);
        });
        etiquetasSala.forEach(({ nodo, punto }) => colocar(nodo, punto));
        requestAnimationFrame(animar);
    }
    requestAnimationFrame(animar);

    return {
        actualizar,
        seleccionar(id) {
            seleccionado = id;
            const robot = id && robots.get(id);
            if (robot) orbita.enfocar(robot.lugar ? robot.lugar.punto : robot.grupo.position, 13);
            else if (!resaltados) orbita.general();
            pintarSeleccion();
        },
        resaltar(ids, proyectoId = null) {
            resaltados = ids ? new Set(ids) : null;
            const indice = proyectoId ? departamentoDe.get(proyectoId) : undefined;
            edificio.alfombras.forEach((alfombra, i) => {
                alfombra.material.color.copy(i === indice ? colorResalte : colorAlfombra);
            });
            if (indice !== undefined) orbita.enfocar(DEPARTAMENTOS[indice].centro, 20);
            else if (!seleccionado) orbita.general();
            pintarSeleccion();
        },
    };
}
