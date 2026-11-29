/**
 * oficina/js/escena.js
 * Koda Studio en 3D: el edificio en su calle y, dentro, la empresa.
 *
 * Exterior: calle con dos carriles y coches, aceras, paso de cebra,
 * farolas, árboles, un parque enfrente y edificios vecinos.
 * Interior (sin techo, para verlo desde arriba):
 *   - Seis departamentos, tres a cada lado: Desarrollo, Diseño, Marketing
 *     (izquierda) y Finanzas, Operaciones, Legal (derecha). Cada agente
 *     tiene su escritorio en su departamento.
 *   - Oficina central (Claude y Dirección) al fondo, en el centro.
 *   - Sala de juntas en el centro, con el tablero de tareas.
 *   - Recepción y entrada en la fachada.
 * Un departamento se enciende solo si algún proyecto activo lo usa.
 * Los agentes caminan: trabajando, a su escritorio; libres, a la sala de juntas.
 * Estilo plano (flat shading, sin sombras) según documentacion/DESIGN.md.
 */

import {
    BoxGeometry,
    CanvasTexture,
    Color,
    CylinderGeometry,
    DirectionalLight,
    Fog,
    Group,
    HemisphereLight,
    IcosahedronGeometry,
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

/* ============ Planta ============ */
const ALTO_MURO = 3.4;
const ALTO_TABIQUE = 1.1;
const X_PASILLO = 6.25; // pasillos entre la columna central y los departamentos
const Z_VESTIBULO = 7.2; // recepción: une los dos lados
const Z_PASILLO_FONDO = -5.25; // pasillo entre la sala de juntas y la oficina central
const EDIFICIO = { x0: -18.5, x1: 18.5, z0: -12.5, z1: 10.5 };

// Izquierda (fondo → frente) y derecha (fondo → frente).
const SALAS_DEPARTAMENTO = [
    { id: 'desarrollo', x0: -18.5, x1: -7, z0: -12.5, z1: -4.67 },
    { id: 'diseno', x0: -18.5, x1: -7, z0: -4.67, z1: 2.67 },
    { id: 'marketing', x0: -18.5, x1: -7, z0: 2.67, z1: 10.5 },
    { id: 'finanzas', x0: 7, x1: 18.5, z0: -12.5, z1: -4.67 },
    { id: 'operaciones', x0: 7, x1: 18.5, z0: -4.67, z1: 2.67 },
    { id: 'legal', x0: 7, x1: 18.5, z0: 2.67, z1: 10.5 },
].map((d) => {
    const lado = d.x0 < 0 ? -1 : 1;
    const cx = (d.x0 + d.x1) / 2;
    const cz = (d.z0 + d.z1) / 2;
    const muroX = lado < 0 ? d.x1 : d.x0;
    const escritorios = [];
    [-1.6, 1.9].forEach((dz) => [-3.5, 0, 3.5].forEach((dx) => escritorios.push({ x: cx + dx, z: cz + dz })));
    return {
        ...d,
        lado,
        centro: { x: cx, z: cz },
        muroX,
        puertaZ: cz,
        interior: { x: muroX - lado * 0.9, z: cz },
        pasillo: { x: lado * X_PASILLO, z: cz },
        escritorios,
    };
});

const SALA = { x0: -5.5, x1: 5.5, z0: -4.5, z1: 4.5, mesaZ: 0, puertaZ: 3 };
SALA.sillas = [];
for (let i = 0; i < 8; i += 1) {
    const x = -3.5 + i;
    SALA.sillas.push({ x, z: SALA.mesaZ - 1.25, giro: 0 });
    SALA.sillas.push({ x, z: SALA.mesaZ + 1.25, giro: Math.PI });
}

const CENTRAL = {
    x0: -5.5, x1: 5.5, z0: -12.5, z1: -6.2,
    puestos: { claude: { x: -1.6, z: -9.6 }, 'director-proyectos': { x: 2.4, z: -9.6 } },
};

/* ============ Ayudas ============ */
function material(token, extra = {}) {
    return new MeshLambertMaterial({ color: new Color(leerToken(token)), flatShading: true, ...extra });
}

function caja(ancho, alto, fondo, mat, x = 0, y = 0, z = 0) {
    const malla = new Mesh(new BoxGeometry(ancho, alto, fondo), mat);
    malla.position.set(x, y, z);
    return malla;
}

/** Muro recto alineado con un eje, con huecos de puerta. */
function muro(grupo, mat, { x0, z0, x1, z1, alto, y = 0, grosor = 0.16, huecos = [], ancho = 1.7 }) {
    const enX = z0 === z1;
    const cortes = [enX ? x0 : z0, ...huecos.flatMap((h) => [h - ancho / 2, h + ancho / 2]), enX ? x1 : z1];
    for (let i = 0; i < cortes.length; i += 2) {
        const a = cortes[i];
        const b = cortes[i + 1];
        if (b - a < 0.05) continue;
        const medio = (a + b) / 2;
        grupo.add(enX
            ? caja(b - a, alto, grosor, mat, medio, y + alto / 2, z0)
            : caja(grosor, alto, b - a, mat, x0, y + alto / 2, medio));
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

/** Aleatorio con semilla: el barrio sale igual en cada carga. */
function crearAzar(semilla) {
    let s = semilla;
    return () => {
        s = (s * 16807) % 2147483647;
        return (s - 1) / 2147483646;
    };
}

/* ============ Exterior ============ */
function construirArbol(grupo, mats, x, z, escala = 1) {
    const arbol = new Group();
    arbol.add(caja(0.25, 1.4, 0.25, mats.tronco, 0, 0.7, 0));
    const copa = new Mesh(new IcosahedronGeometry(1.1, 0), mats.copa);
    copa.position.y = 2.1;
    arbol.add(copa);
    const copa2 = new Mesh(new IcosahedronGeometry(0.75, 0), mats.copaOscura);
    copa2.position.set(0.5, 2.6, 0.2);
    arbol.add(copa2);
    arbol.scale.setScalar(escala);
    arbol.position.set(x, 0, z);
    grupo.add(arbol);
}

function construirFarola(grupo, mats, x, z) {
    const farola = new Group();
    farola.add(caja(0.12, 4, 0.12, mats.oscuro, 0, 2, 0));
    farola.add(caja(0.9, 0.1, 0.18, mats.oscuro, -0.4, 4, 0));
    farola.add(caja(0.4, 0.08, 0.3, mats.luzFarola, -0.75, 3.92, 0));
    farola.position.set(x, 0, z);
    grupo.add(farola);
}

function construirCoche(mats, colorToken) {
    const coche = new Group();
    const carroceria = material(colorToken);
    coche.add(caja(3.6, 0.7, 1.7, carroceria, 0, 0.55, 0));
    coche.add(caja(2.0, 0.6, 1.5, carroceria, -0.2, 1.15, 0));
    coche.add(caja(2.05, 0.42, 1.55, mats.vidrioCoche, -0.2, 1.17, 0));
    [[-1.2, 0.85], [1.2, 0.85], [-1.2, -0.85], [1.2, -0.85]].forEach(([dx, dz]) => {
        const rueda = new Mesh(new CylinderGeometry(0.36, 0.36, 0.25, 10), mats.oscuro);
        rueda.rotation.x = Math.PI / 2;
        rueda.position.set(dx, 0.36, dz);
        coche.add(rueda);
    });
    coche.add(caja(0.08, 0.18, 0.4, mats.luzFarola, 1.8, 0.65, 0.5));
    coche.add(caja(0.08, 0.18, 0.4, mats.luzFarola, 1.8, 0.65, -0.5));
    return coche;
}

function construirExterior(escena) {
    const mats = {
        cesped: material('--color-cesped'),
        copa: material('--color-cesped-oscuro'),
        copaOscura: material('--color-agente-backend'),
        tronco: material('--color-bronze-dark'),
        asfalto: material('--color-asfalto'),
        acera: material('--color-acera'),
        linea: new MeshBasicMaterial({ color: new Color(leerToken('--color-linea-vial')) }),
        oscuro: material('--color-charcoal'),
        luzFarola: new MeshBasicMaterial({ color: new Color(leerToken('--color-linen-light')) }),
        vidrioCoche: material('--color-vidrio'),
        ventana: material('--color-vidrio'),
        banco: material('--color-bronze'),
        vecinos: ['--color-vecino-1', '--color-vecino-2', '--color-vecino-3'].map((t) => material(t)),
    };
    const exterior = new Group();
    escena.add(exterior);

    // Suelo, aceras y calle (la calle corre a lo largo de x, delante de la fachada).
    exterior.add(caja(200, 0.2, 160, mats.cesped, 0, -0.22, 0));
    exterior.add(caja(44, 0.12, 31, mats.acera, 0, -0.06, -0.5));
    exterior.add(caja(200, 0.1, 7.2, mats.asfalto, 0, -0.05, 18.1));
    exterior.add(caja(200, 0.14, 0.25, mats.acera, 0, -0.02, 14.4));
    exterior.add(caja(200, 0.14, 0.25, mats.acera, 0, -0.02, 21.8));
    exterior.add(caja(200, 0.12, 3, mats.acera, 0, -0.06, 23.4));
    for (let x = -96; x <= 96; x += 4.5) exterior.add(caja(2.2, 0.02, 0.16, mats.linea, x, 0.01, 18.1));
    for (let i = 0; i < 7; i += 1) exterior.add(caja(3.2, 0.02, 0.5, mats.linea, 0, 0.01, 15.1 + i)); // paso de cebra

    // Farolas y árboles en las aceras.
    [-30, -22, -16, -8, 8, 16, 22, 30].forEach((x) => construirFarola(exterior, mats, x, 13.6));
    [-12, -4, 4, 12].forEach((x) => construirFarola(exterior, mats, x, 22.6));
    [-20.5, 20.5].forEach((x) => [-9, -1, 7].forEach((z) => construirArbol(exterior, mats, x, z, 1)));
    [-26, -12, 12, 26].forEach((x) => construirArbol(exterior, mats, x, 12.6, 0.9));

    // Parque enfrente: árboles y bancos.
    const azar = crearAzar(7);
    for (let i = 0; i < 22; i += 1) {
        construirArbol(exterior, mats, -45 + azar() * 90, 27 + azar() * 16, 0.9 + azar() * 0.6);
    }
    [-10, -3, 3, 10].forEach((x) => {
        exterior.add(caja(1.8, 0.12, 0.5, mats.banco, x, 0.45, 25.6));
        exterior.add(caja(1.8, 0.5, 0.1, mats.banco, x, 0.7, 25.85));
    });

    // Edificios vecinos: detrás y a los lados, sin tapar la vista.
    const vecino = (x, z, ancho, fondo, alto, indice) => {
        const bloque = new Group();
        bloque.add(caja(ancho, alto, fondo, mats.vecinos[indice % 3], 0, alto / 2, 0));
        for (let y = 1.6; y < alto - 0.8; y += 2.2) {
            for (let vx = -ancho / 2 + 1.2; vx < ancho / 2 - 0.8; vx += 2) {
                bloque.add(caja(1.1, 1.1, 0.05, mats.ventana, vx, y, fondo / 2 + 0.03));
            }
        }
        bloque.position.set(x, 0, z);
        exterior.add(bloque);
    };
    let x = -58;
    let n = 0;
    while (x < 58) {
        const ancho = 8 + azar() * 7;
        vecino(x + ancho / 2, -34 - azar() * 8, ancho, 10, 7 + azar() * 9, n);
        x += ancho + 1.5;
        n += 1;
    }
    vecino(-34, -4, 10, 22, 7, 1);
    vecino(34, -4, 10, 22, 6, 2);
    vecino(-50, -2, 12, 20, 9, 0);
    vecino(50, -2, 12, 20, 8, 1);

    // Coches: dos carriles en sentido contrario.
    const coches = [
        { token: '--color-agente-frontend', carril: 16.4, sentido: 1, x: -40, velocidad: 7 },
        { token: '--color-agente-seguridad', carril: 16.4, sentido: 1, x: 5, velocidad: 6 },
        { token: '--color-linen', carril: 19.8, sentido: -1, x: 30, velocidad: 8 },
        { token: '--color-agente-qa', carril: 19.8, sentido: -1, x: -15, velocidad: 6.5 },
    ].map((c) => {
        const grupo = construirCoche(mats, c.token);
        grupo.position.set(c.x, 0, c.carril);
        grupo.rotation.y = c.sentido > 0 ? 0 : Math.PI;
        exterior.add(grupo);
        return { ...c, grupo };
    });

    return { coches };
}

/* ============ Mobiliario interior ============ */
function construirEscritorio(mats, x, z) {
    const grupo = new Group();
    grupo.add(caja(2.2, 0.08, 1.0, mats.madera, 0, 0.76, 0));
    [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([px, pz]) => grupo.add(caja(0.08, 0.72, 0.08, mats.patas, px, 0.36, pz)));
    grupo.add(caja(2.1, 0.36, 0.04, mats.patas, 0, 0.52, 0.46));
    const placaMat = new MeshLambertMaterial({ color: new Color(leerToken('--color-bronze-dark')), flatShading: true });
    grupo.add(caja(0.9, 0.12, 0.05, placaMat, 0, 0.52, 0.49));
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
    grupo.position.set(x, 0.1, z);
    return { grupo, pantallaMat, placaMat };
}

function construirMaceta(grupo, mats, x, z) {
    grupo.add(caja(0.55, 0.55, 0.55, mats.patas, x, 0.375, z));
    const copa = new Mesh(new IcosahedronGeometry(0.55, 0), mats.hojas);
    copa.position.set(x, 1.15, z);
    grupo.add(copa);
}

function construirEdificio(escena, departamentos) {
    const mats = {
        suelo: material('--color-linen-dark'),
        pared: material('--color-linen'),
        tabique: material('--color-plum-light'),
        zocalo: material('--color-plum'),
        madera: material('--color-bronze-light'),
        patas: material('--color-bronze-dark'),
        oscuro: material('--color-charcoal'),
        silla: material('--color-plum'),
        hojas: material('--color-cesped-oscuro'),
        alfombra: material('--color-linen-light'),
        vidrio: new MeshLambertMaterial({ color: new Color(leerToken('--color-vidrio')), transparent: true, opacity: 0.32 }),
        claude: material('--color-agente-claude'),
    };
    const edificio = new Group();
    escena.add(edificio);
    const { x0, x1, z0, z1 } = EDIFICIO;

    // Suelo y fachadas: fondo e izquierda enteras; derecha y frente bajas con cristal.
    edificio.add(caja(x1 - x0, 0.2, z1 - z0, mats.suelo, 0, 0, (z0 + z1) / 2));
    muro(edificio, mats.pared, { x0, z0, x1, z1: z0, alto: ALTO_MURO, grosor: 0.25 });
    muro(edificio, mats.pared, { x0, z0, x1: x0, z1, alto: ALTO_MURO, grosor: 0.25 });
    edificio.add(caja(x1 - x0, 0.6, 0.28, mats.zocalo, 0, 0.3, z0 + 0.02));
    edificio.add(caja(0.28, 0.6, z1 - z0, mats.zocalo, x0 + 0.02, 0.3, (z0 + z1) / 2));
    muro(edificio, mats.zocalo, { x0: x1, z0, x1, z1, alto: 0.9, grosor: 0.25 });
    muro(edificio, mats.vidrio, { x0: x1, z0, x1, z1, alto: 2.3, y: 0.9, grosor: 0.06 });
    muro(edificio, mats.zocalo, { x0, z0: z1, x1, z1, alto: 0.9, grosor: 0.25, huecos: [0], ancho: 3.2 });
    muro(edificio, mats.vidrio, { x0, z0: z1, x1, z1, alto: 2.3, y: 0.9, grosor: 0.06, huecos: [0], ancho: 3.2 });

    // Marquesina con el letrero sobre la entrada.
    const letrero = lienzoTextura(1024, 256);
    edificio.add(caja(7.4, 0.14, 2.4, mats.zocalo, 0, 3.4, z1 + 1.0));
    edificio.add(caja(0.14, 3.4, 0.14, mats.oscuro, -3.5, 1.7, z1 + 2.1));
    edificio.add(caja(0.14, 3.4, 0.14, mats.oscuro, 3.5, 1.7, z1 + 2.1));
    edificio.add(caja(7.2, 1.9, 0.1, mats.zocalo, 0, 4.35, z1 + 2.13));
    const cartel = new Mesh(new PlaneGeometry(7, 1.75), new MeshBasicMaterial({ map: letrero.textura }));
    cartel.position.set(0, 4.35, z1 + 2.2);
    edificio.add(cartel);
    [-5, 5].forEach((dx) => construirMaceta(edificio, mats, dx, z1 + 1.6));

    // Departamentos.
    const salas = new Map();
    SALAS_DEPARTAMENTO.forEach((s) => {
        const info = departamentos.find((d) => d.id === s.id);
        const colorDepto = new Color(leerToken(info.token));
        muro(edificio, mats.tabique, { x0: s.muroX, z0: s.z0, x1: s.muroX, z1: s.z1, alto: ALTO_TABIQUE, huecos: [s.puertaZ] });
        const alfombra = caja(s.x1 - s.x0 - 1.4, 0.02, s.z1 - s.z0 - 1.2,
            new MeshLambertMaterial({ color: colorDepto.clone(), flatShading: true }), s.centro.x, 0.11, s.centro.z);
        edificio.add(alfombra);
        // Lámpara colgante: se enciende si el departamento está en un proyecto activo.
        const lamparaMat = new MeshBasicMaterial({ color: new Color(leerToken('--color-charcoal')) });
        edificio.add(caja(7.5, 0.1, 0.35, lamparaMat, s.centro.x, 3.0, s.centro.z));
        edificio.add(caja(0.03, 0.4, 0.03, mats.oscuro, s.centro.x - 3.5, 3.25, s.centro.z));
        edificio.add(caja(0.03, 0.4, 0.03, mats.oscuro, s.centro.x + 3.5, 3.25, s.centro.z));
        const escritorios = s.escritorios.map((e) => {
            const escritorio = construirEscritorio(mats, e.x, e.z);
            edificio.add(escritorio.grupo);
            return escritorio;
        });
        construirMaceta(edificio, mats, s.lado < 0 ? s.x0 + 0.8 : s.x1 - 0.8, s.z0 + 0.8);
        salas.set(s.id, { ...s, alfombra, lamparaMat, colorDepto, muebles: escritorios });
    });
    muro(edificio, mats.tabique, { x0, z0: -4.67, x1: -7, z1: -4.67, alto: ALTO_TABIQUE });
    muro(edificio, mats.tabique, { x0, z0: 2.67, x1: -7, z1: 2.67, alto: ALTO_TABIQUE });
    muro(edificio, mats.tabique, { x0: 7, z0: -4.67, x1, z1: -4.67, alto: ALTO_TABIQUE });
    muro(edificio, mats.tabique, { x0: 7, z0: 2.67, x1, z1: 2.67, alto: ALTO_TABIQUE });

    // Sala de juntas: muro alto al fondo (tablero) y mesa para dieciséis.
    muro(edificio, mats.pared, { x0: SALA.x0, z0: SALA.z0, x1: SALA.x1, z1: SALA.z0, alto: 2.8, grosor: 0.2 });
    muro(edificio, mats.tabique, { x0: SALA.x0, z0: SALA.z0, x1: SALA.x0, z1: SALA.z1, alto: ALTO_TABIQUE, huecos: [SALA.puertaZ] });
    muro(edificio, mats.tabique, { x0: SALA.x1, z0: SALA.z0, x1: SALA.x1, z1: SALA.z1, alto: ALTO_TABIQUE, huecos: [SALA.puertaZ] });
    muro(edificio, mats.tabique, { x0: SALA.x0, z0: SALA.z1, x1: SALA.x1, z1: SALA.z1, alto: ALTO_TABIQUE });
    edificio.add(caja(10.2, 0.02, 8.4, mats.alfombra, 0, 0.11, 0));
    edificio.add(caja(8.6, 0.1, 1.7, mats.madera, 0, 0.86, SALA.mesaZ));
    [[-4, -0.6], [4, -0.6], [-4, 0.6], [4, 0.6]].forEach(([dx, dz]) => edificio.add(caja(0.12, 0.72, 0.12, mats.patas, dx, 0.46, SALA.mesaZ + dz)));
    SALA.sillas.forEach((s) => {
        const atras = s.giro === 0 ? -0.3 : 0.3;
        edificio.add(caja(0.5, 0.08, 0.48, mats.silla, s.x, 0.58, s.z));
        edificio.add(caja(0.5, 0.66, 0.08, mats.silla, s.x, 0.94, s.z + atras));
    });
    const tablero = lienzoTextura(1800, 760);
    edificio.add(caja(9.6, 2.3, 0.08, mats.zocalo, 0, 1.6, SALA.z0 + 0.14));
    const pantallaTablero = new Mesh(new PlaneGeometry(9.4, 2.15), new MeshBasicMaterial({ map: tablero.textura }));
    pantallaTablero.position.set(0, 1.6, SALA.z0 + 0.19);
    edificio.add(pantallaTablero);

    // Oficina central: frente de cristal, dos mesas y sofá.
    muro(edificio, mats.tabique, { x0: CENTRAL.x0, z0: CENTRAL.z1, x1: CENTRAL.x1, z1: CENTRAL.z1, alto: 0.7, huecos: [0] });
    muro(edificio, mats.vidrio, { x0: CENTRAL.x0, z0: CENTRAL.z1, x1: CENTRAL.x1, z1: CENTRAL.z1, alto: 1.8, y: 0.7, grosor: 0.05, huecos: [0] });
    muro(edificio, mats.tabique, { x0: CENTRAL.x0, z0: CENTRAL.z0, x1: CENTRAL.x0, z1: CENTRAL.z1, alto: 2.5 });
    muro(edificio, mats.tabique, { x0: CENTRAL.x1, z0: CENTRAL.z0, x1: CENTRAL.x1, z1: CENTRAL.z1, alto: 2.5 });
    edificio.add(caja(10.4, 0.02, 5.8, mats.claude, 0, 0.112, -9.35));
    const puestosCentrales = new Map();
    Object.entries(CENTRAL.puestos).forEach(([id, p]) => {
        const escritorio = construirEscritorio(mats, p.x, p.z + 0.85);
        edificio.add(escritorio.grupo);
        puestosCentrales.set(id, escritorio);
    });
    edificio.add(caja(2.6, 0.45, 0.8, mats.zocalo, -3.6, 0.32, -11.7));
    edificio.add(caja(2.6, 0.6, 0.2, mats.zocalo, -3.6, 0.65, -12.05));
    construirMaceta(edificio, mats, 4.6, -11.6);

    // Recepción.
    edificio.add(caja(3.4, 1.0, 0.8, mats.zocalo, 0, 0.6, 8.3));
    edificio.add(caja(3.6, 0.06, 1.0, mats.madera, 0, 1.13, 8.3));
    [-4.6, 4.6].forEach((dx) => construirMaceta(edificio, mats, dx, 9.6));

    return { salas, letrero, tablero, puestosCentrales };
}

function dibujarLetrero({ lienzo, textura }) {
    const ctx = lienzo.getContext('2d');
    ctx.fillStyle = leerToken('--color-plum-dark');
    ctx.fillRect(0, 0, lienzo.width, lienzo.height);
    ctx.fillStyle = leerToken('--color-linen');
    ctx.font = '700 120px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KODA STUDIO', lienzo.width / 2, lienzo.height / 2 + 6);
    textura.needsUpdate = true;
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
    const aro = new Mesh(new RingGeometry(0.75, 0.86, 40), new MeshBasicMaterial({ color: colorAgente, transparent: true, opacity: 0.9 }));
    aro.rotation.x = -Math.PI / 2;
    aro.position.y = 0.04;
    aro.visible = false;
    robot.add(aro);
    if (agente.id === 'claude') robot.scale.setScalar(1.15);
    robot.traverse((objeto) => { objeto.userData.agenteId = agente.id; });
    return {
        grupo: robot, cabeza, luz, brazoIzq, brazoDer, piernaIzq, piernaDer, aro,
        fase: Math.random() * Math.PI * 2,
        trabajando: false, bloqueado: false, ruta: [], giroFinal: 0, lugar: null,
    };
}

/* ============ Lugares y rutas ============ */
// Cada lugar sabe cómo se entra y se sale; las rutas pasan por puertas y pasillos.
function lugarSala(indice) {
    const silla = SALA.sillas[indice % SALA.sillas.length];
    const lado = silla.x <= 0 ? -1 : 1;
    const filaZ = silla.giro === 0 ? silla.z - 0.9 : silla.z + 0.9;
    const tramo = [
        { x: lado * X_PASILLO, z: SALA.puertaZ },
        { x: lado * 4.9, z: SALA.puertaZ },
        { x: lado * 4.9, z: filaZ },
        { x: silla.x, z: filaZ },
    ];
    return {
        clave: `sala-${indice}`,
        sala: 'sala',
        lado,
        punto: { x: silla.x, z: silla.z + (silla.giro === 0 ? -0.15 : 0.15) },
        giro: silla.giro,
        entrada: () => tramo,
        salida: () => [...tramo].reverse(),
    };
}

function lugarEscritorio(sala, indice) {
    const e = sala.escritorios[indice];
    const punto = { x: e.x, z: e.z - 0.85 };
    const tramo = [
        sala.pasillo,
        { x: sala.interior.x, z: sala.interior.z },
        { x: e.x + 1.75, z: sala.centro.z + 0.1 },
        { x: e.x + 1.75, z: punto.z },
    ];
    return {
        clave: `${sala.id}-${indice}`,
        sala: sala.id,
        lado: sala.lado,
        punto,
        giro: 0,
        entrada: () => tramo,
        salida: () => [...tramo].reverse(),
    };
}

function lugarCentral(id) {
    const p = CENTRAL.puestos[id];
    const punto = { x: p.x, z: p.z };
    const tramo = (lado) => [
        { x: lado * X_PASILLO, z: Z_PASILLO_FONDO },
        { x: 0, z: Z_PASILLO_FONDO },
        { x: 0, z: -7.2 },
        { x: p.x + 1.6, z: -7.2 },
        { x: p.x + 1.6, z: punto.z },
    ];
    return {
        clave: `central-${id}`,
        sala: 'central',
        lado: 0,
        punto,
        giro: 0,
        entrada: (lado) => tramo(lado),
        salida: (lado) => [...tramo(lado)].reverse(),
    };
}

function rutaEntre(desde, hasta) {
    if (desde.sala === hasta.sala) return [hasta.punto];
    const ladoSalida = desde.lado || hasta.lado || 1;
    const ladoEntrada = hasta.lado || ladoSalida;
    const puntos = [...desde.salida(ladoSalida)];
    if (ladoSalida !== ladoEntrada) {
        puntos.push({ x: ladoSalida * X_PASILLO, z: Z_VESTIBULO }, { x: ladoEntrada * X_PASILLO, z: Z_VESTIBULO });
    }
    return [...puntos, ...hasta.entrada(ladoEntrada), hasta.punto];
}

/* ============ Escena ============ */
export function crearEscena({ lienzo, capaEtiquetas, agentes, departamentos, alSeleccionar }) {
    let renderizador;
    try {
        renderizador = new WebGLRenderer({ canvas: lienzo, antialias: true });
    } catch {
        return null;
    }
    renderizador.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const reducirMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
    const escena = new Scene();
    const cielo = new Color(leerToken('--color-cielo'));
    escena.background = cielo;
    escena.fog = new Fog(cielo, 90, 190);
    escena.add(new HemisphereLight(new Color(leerToken('--color-linen-light')), new Color(leerToken('--color-cesped')), 2.1));
    const sol = new DirectionalLight(new Color(leerToken('--color-linen-light')), 1.7);
    sol.position.set(-12, 22, 14);
    escena.add(sol);

    const camara = new PerspectiveCamera(36, 1, 0.1, 400);
    const exterior = construirExterior(escena);
    const edificio = construirEdificio(escena, departamentos);
    const porId = new Map(agentes.map((a) => [a.id, a]));
    const colorApagado = new Color(leerToken('--color-linen-dark'));
    const lamparaApagada = new Color(leerToken('--color-charcoal'));

    // Escritorio fijo de cada agente en su departamento (o en la oficina central).
    const puestoDe = new Map();
    SALAS_DEPARTAMENTO.forEach((s) => {
        const sala = edificio.salas.get(s.id);
        agentes.filter((a) => a.departamento === s.id).forEach((agente, i) => {
            if (i >= sala.muebles.length) return;
            const escritorio = sala.muebles[i];
            escritorio.placaMat.color.set(leerToken(agente.token));
            puestoDe.set(agente.id, { lugar: lugarEscritorio(sala, i), escritorio, color: new Color(leerToken(agente.token)) });
        });
    });
    Object.keys(CENTRAL.puestos).forEach((id) => {
        const agente = porId.get(id);
        if (!agente) return;
        const escritorio = edificio.puestosCentrales.get(id);
        escritorio.placaMat.color.set(leerToken(agente.token));
        puestoDe.set(id, { lugar: lugarCentral(id), escritorio, color: new Color(leerToken(agente.token)) });
    });

    // Etiquetas de las salas.
    const etiquetasSala = new Map();
    const crearEtiquetaSala = (clave, texto, x, z, y = 2.9) => {
        const nodo = document.createElement('span');
        nodo.className = 'etiqueta etiqueta--sala';
        nodo.textContent = texto;
        capaEtiquetas.append(nodo);
        etiquetasSala.set(clave, { nodo, punto: new Vector3(x, y, z) });
    };
    crearEtiquetaSala('central', 'Oficina central', 0, -11.8);
    crearEtiquetaSala('sala', 'Sala de juntas', 0, 4.3);
    SALAS_DEPARTAMENTO.forEach((s) => {
        crearEtiquetaSala(s.id, departamentos.find((d) => d.id === s.id).nombre, s.centro.x, s.z0 + 0.9);
    });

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
        const nombre = document.createElement('span');
        nombre.className = 'etiqueta__nombre';
        nombre.textContent = agente.nombre;
        const actividad = document.createElement('span');
        actividad.className = 'etiqueta__actividad';
        actividad.hidden = true;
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
        puntero.set(((evento.clientX - rect.left) / rect.width) * 2 - 1, -((evento.clientY - rect.top) / rect.height) * 2 + 1);
        raycaster.setFromCamera(puntero, camara);
        const [impacto] = raycaster.intersectObjects(grupos, true);
        return impacto ? impacto.object.userData.agenteId : null;
    }

    const orbita = crearCamaraOrbital(camara, lienzo, { alHacerClic: (evento) => alSeleccionar(agenteEn(evento)) });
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
            robot.grupo.position.set(lugar.punto.x, 0.1, lugar.punto.z);
            robot.grupo.rotation.y = lugar.giro;
            robot.ruta = [];
        } else {
            robot.ruta = rutaEntre(robot.lugar, lugar).map((p) => ({ ...p }));
        }
        robot.lugar = lugar;
    }

    let primeraVez = true;
    let departamentosActivos = new Set();
    let proyectosActivos = [];
    let resaltadoDeptos = null;
    let seleccionado = null;
    let resaltados = null;

    function departamentosDe(proyecto) {
        if (Array.isArray(proyecto.departamentos) && proyecto.departamentos.length) return proyecto.departamentos;
        return [...new Set(proyecto.tareas.map((t) => porId.get(t.agente)?.departamento).filter((d) => d && d !== 'direccion'))];
    }

    function pintarDepartamentos() {
        edificio.salas.forEach((sala, id) => {
            const activo = departamentosActivos.has(id);
            const marcado = resaltadoDeptos ? resaltadoDeptos.has(id) : activo;
            sala.alfombra.material.color.copy(marcado ? sala.colorDepto : colorApagado);
            sala.lamparaMat.color.copy(activo ? sala.colorDepto : lamparaApagada);
            const etiqueta = etiquetasSala.get(id).nodo;
            etiqueta.classList.toggle('is-activa', activo);
            etiqueta.classList.toggle('is-atenuada', Boolean(resaltadoDeptos) && !resaltadoDeptos.has(id));
        });
    }

    function pintarSeleccion() {
        robots.forEach((robot, id) => {
            const marcado = id === seleccionado || Boolean(resaltados && resaltados.has(id));
            robot.aro.visible = marcado;
            robot.aro.material.opacity = id === seleccionado ? 0.95 : 0.55;
            const etiqueta = etiquetas.get(id);
            etiqueta.classList.toggle('is-seleccionada', id === seleccionado);
            etiqueta.classList.toggle('is-atenuada', Boolean(resaltados) && !resaltados.has(id) && id !== seleccionado);
            const enLaSala = robot.lugar?.sala === 'sala';
            etiqueta.classList.toggle('is-compacta', enLaSala && id !== seleccionado && !(resaltados && resaltados.has(id)));
        });
    }

    function actualizar({ estados, proyectos }) {
        proyectosActivos = proyectos.filter((p) => p.estado === 'activo');
        departamentosActivos = new Set(proyectosActivos.flatMap(departamentosDe));

        let ultimo = null;
        estados.forEach((datos, id) => {
            if (datos.estado === 'disponible' || !datos.actividad) return;
            if (!ultimo || String(datos.actualizado ?? '') > String(estados.get(ultimo).actualizado ?? '')) ultimo = id;
        });

        const enSala = agentes.filter((a) => a.id !== 'claude');
        agentes.forEach((agente) => {
            const robot = robots.get(agente.id);
            const datos = estados.get(agente.id) || {};
            robot.trabajando = datos.estado === 'trabajando';
            robot.bloqueado = datos.estado === 'bloqueado';

            const etiqueta = etiquetas.get(agente.id);
            etiqueta.classList.toggle('is-trabajando', robot.trabajando);
            etiqueta.classList.toggle('is-bloqueado', robot.bloqueado);
            etiqueta.classList.toggle('is-destacada', agente.id === ultimo);
            const actividad = etiqueta.querySelector('.etiqueta__actividad');
            const texto = datos.actividad && datos.estado !== 'disponible'
                ? `${robot.bloqueado ? 'Bloqueado: ' : ''}${datos.actividad}` : '';
            actividad.textContent = String(texto);
            actividad.hidden = !texto;

            const puesto = puestoDe.get(agente.id);
            if (puesto) puesto.escritorio.encendida = robot.trabajando;
            const enSuPuesto = agente.id === 'claude' || robot.trabajando || robot.bloqueado;
            if (enSuPuesto && puesto) moverA(robot, puesto.lugar, primeraVez);
            else moverA(robot, lugarSala(enSala.indexOf(agente)), primeraVez);
        });

        pintarDepartamentos();
        dibujarTablero(edificio.tablero, proyectos, porId);
        dibujarLetrero(edificio.letrero);
        primeraVez = false;
        pintarSeleccion();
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

        if (!quieto) {
            exterior.coches.forEach((c) => {
                c.grupo.position.x += c.sentido * c.velocidad * dt;
                if (c.grupo.position.x > 70) c.grupo.position.x = -70;
                if (c.grupo.position.x < -70) c.grupo.position.x = 70;
            });
        }

        robots.forEach((r) => {
            const caminando = r.ruta.length > 0;
            if (caminando) {
                const destino = r.ruta[0];
                const dx = destino.x - r.grupo.position.x;
                const dz = destino.z - r.grupo.position.z;
                const distancia = Math.hypot(dx, dz);
                const paso = 2.8 * dt;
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
                const dif = Math.atan2(Math.sin(r.giroFinal - r.grupo.rotation.y), Math.cos(r.giroFinal - r.grupo.rotation.y));
                r.grupo.rotation.y += dif * Math.min(1, dt * 6);
            }
            const zancada = caminando && !quieto ? Math.sin(t * 11 + r.fase) * 0.45 : 0;
            r.piernaIzq.rotation.x = zancada;
            r.piernaDer.rotation.x = -zancada;
            r.grupo.position.y = 0.1 + (caminando && !quieto ? Math.abs(Math.sin(t * 11 + r.fase)) * 0.05 : 0);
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

        puestoDe.forEach(({ escritorio, color }, id) => {
            const brillo = escritorio.encendida ? 0.85 + (quieto ? 0 : Math.sin(t * 9 + id.length) * 0.1) : 0.25;
            escritorio.pantallaMat.color.copy(color).multiplyScalar(brillo);
        });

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
            if (robot) orbita.enfocar(robot.lugar ? robot.lugar.punto : robot.grupo.position, 16);
            else if (!resaltados) orbita.general();
            pintarSeleccion();
        },
        resaltar(ids, proyectoId = null) {
            resaltados = ids ? new Set(ids) : null;
            const proyecto = proyectoId ? proyectosActivos.find((p) => p.id === proyectoId) : null;
            resaltadoDeptos = proyecto ? new Set(departamentosDe(proyecto)) : null;
            pintarDepartamentos();
            if (!seleccionado) orbita.general();
            pintarSeleccion();
        },
    };
}
