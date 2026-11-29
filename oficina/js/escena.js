/**
 * oficina/js/escena.js
 * La oficina en 3D: sala, escritorios y un robot por agente.
 * Estilo plano (flat shading, sin sombras) para seguir documentacion/DESIGN.md.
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

const ALTO_SALA = 4.6;
const ANCHO_SALA = 22;
const FONDO_SALA = 17;

function material(token, extra = {}) {
    return new MeshLambertMaterial({ color: new Color(leerToken(token)), flatShading: true, ...extra });
}

function caja(ancho, alto, fondo, mat, x = 0, y = 0, z = 0) {
    const malla = new Mesh(new BoxGeometry(ancho, alto, fondo), mat);
    malla.position.set(x, y, z);
    return malla;
}

/* ============ Sala ============ */
function construirSala(escena) {
    const suelo = material('--color-linen-dark');
    const pared = material('--color-linen');
    const zocalo = material('--color-plum');
    const marco = material('--color-plum-light');
    const vidrio = new MeshBasicMaterial({ color: new Color(leerToken('--color-bronze-light')) });
    const alfombra = material('--color-linen-light');
    const maceta = material('--color-bronze-dark');
    const hojas = material('--color-agente-backend');

    const z0 = -FONDO_SALA / 2;
    const x0 = -ANCHO_SALA / 2;

    escena.add(caja(ANCHO_SALA, 0.2, FONDO_SALA, suelo, 0, -0.1, 0));
    escena.add(caja(ANCHO_SALA, ALTO_SALA, 0.2, pared, 0, ALTO_SALA / 2, z0));
    escena.add(caja(0.2, ALTO_SALA, FONDO_SALA, pared, x0, ALTO_SALA / 2, 0));
    escena.add(caja(ANCHO_SALA, 0.7, 0.24, zocalo, 0, 0.35, z0 + 0.02));
    escena.add(caja(0.24, 0.7, FONDO_SALA, zocalo, x0 + 0.02, 0.35, 0));

    // Ventanas en la pared izquierda.
    [-4.5, 0.5, 5.5].forEach((z) => {
        escena.add(caja(0.08, 2.2, 3.2, vidrio, x0 + 0.12, 2.3, z));
        escena.add(caja(0.14, 2.4, 0.12, marco, x0 + 0.14, 2.3, z - 1.6));
        escena.add(caja(0.14, 2.4, 0.12, marco, x0 + 0.14, 2.3, z + 1.6));
        escena.add(caja(0.14, 0.12, 3.3, marco, x0 + 0.14, 3.45, z));
        escena.add(caja(0.14, 0.12, 3.3, marco, x0 + 0.14, 1.15, z));
        escena.add(caja(0.14, 2.2, 0.06, marco, x0 + 0.14, 2.3, z));
    });

    // Alfombras por zona.
    escena.add(caja(4.6, 0.02, 3.4, alfombra, 0, 0.01, -4.8));
    escena.add(caja(17, 0.02, 3.2, alfombra, 0, 0.01, -0.95));
    escena.add(caja(17, 0.02, 3.2, alfombra, 0, 0.01, 3.25));

    // Plantas en las esquinas.
    [[-9.8, -7.3], [9.8, -7.3], [-9.8, 7.4], [9.6, 7.4], [-3.2, -5.4], [3.2, -5.4]].forEach(([x, z]) => {
        const planta = new Group();
        planta.add(caja(0.6, 0.6, 0.6, maceta, 0, 0.3, 0));
        const copa = new Mesh(new ConeGeometry(0.55, 1.5, 6), hojas);
        copa.position.y = 1.35;
        planta.add(copa);
        planta.position.set(x, 0, z);
        escena.add(planta);
    });

    // Pizarra de proyectos en la pared del fondo.
    const lienzoPizarra = document.createElement('canvas');
    lienzoPizarra.width = 1400;
    lienzoPizarra.height = 520;
    const textura = new CanvasTexture(lienzoPizarra);
    textura.colorSpace = SRGBColorSpace;
    escena.add(caja(8.4, 3.1, 0.12, marco, 0, 2.75, z0 + 0.14));
    const pizarra = new Mesh(new PlaneGeometry(8.1, 3.0), new MeshBasicMaterial({ map: textura }));
    pizarra.position.set(0, 2.75, z0 + 0.21);
    escena.add(pizarra);

    return { lienzoPizarra, textura };
}

function dibujarPizarra({ lienzoPizarra, textura }, proyectos) {
    const ctx = lienzoPizarra.getContext('2d');
    const { width: w, height: h } = lienzoPizarra;
    ctx.fillStyle = leerToken('--color-plum-dark');
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = leerToken('--color-bronze-light');
    ctx.font = '500 30px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('KODA STUDIO · PROYECTOS ACTIVOS', w / 2, 70);

    const activos = proyectos.filter((p) => p.estado === 'activo').slice(0, 4);
    ctx.textAlign = 'left';
    if (activos.length === 0) {
        ctx.fillStyle = leerToken('--color-linen');
        ctx.font = '700 64px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Sin proyectos activos', w / 2, h / 2 + 30);
    }
    activos.forEach((proyecto, i) => {
        const y = 160 + i * 92;
        const hechas = proyecto.tareas.filter((t) => t.estado === 'hecho').length;
        const total = proyecto.tareas.length;

        ctx.fillStyle = leerToken('--color-linen');
        ctx.font = '700 54px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(proyecto.nombre, 90, y);

        ctx.fillStyle = leerToken('--color-bronze-light');
        ctx.font = '500 30px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(`${hechas}/${total} TAREAS`, w - 90, y);
        ctx.textAlign = 'left';

        // Barra de avance.
        ctx.fillStyle = leerToken('--color-plum-light');
        ctx.fillRect(90, y + 18, w - 180, 8);
        ctx.fillStyle = leerToken('--color-bronze');
        ctx.fillRect(90, y + 18, (w - 180) * (total ? hechas / total : 0), 8);
    });
    textura.needsUpdate = true;
}

/* ============ Puesto + robot ============ */
function construirPuesto(agente) {
    const colorAgente = new Color(leerToken(agente.token));
    const madera = material('--color-bronze-light');
    const patas = material('--color-bronze-dark');
    const oscuro = material('--color-charcoal');
    const silla = material('--color-plum');
    const cuerpoMat = new MeshLambertMaterial({ color: colorAgente, flatShading: true });
    const cabezaMat = material('--color-linen-light');
    const visorMat = material('--color-plum-dark');
    const brilloMat = new MeshBasicMaterial({ color: colorAgente });
    const pantallaMat = new MeshBasicMaterial({ color: colorAgente });

    const puesto = new Group();
    const escala = agente.zona === 'direccion' ? 1.12 : 1;

    // Escritorio.
    puesto.add(caja(2.4, 0.08, 1.1, madera, 0, 0.76, 0));
    [[-1.1, -0.45], [1.1, -0.45], [-1.1, 0.45], [1.1, 0.45]].forEach(([x, z]) => {
        puesto.add(caja(0.08, 0.72, 0.08, patas, x, 0.36, z));
    });
    puesto.add(caja(2.3, 0.4, 0.04, patas, 0, 0.5, 0.5)); // faldón frontal
    puesto.add(caja(0.9, 0.12, 0.05, cuerpoMat, 0, 0.5, 0.53)); // placa con el color del agente

    // Portátil: la pantalla mira al agente.
    puesto.add(caja(0.74, 0.03, 0.5, oscuro, 0, 0.815, -0.05));
    const tapa = new Group();
    tapa.add(caja(0.74, 0.48, 0.03, oscuro, 0, 0.24, 0));
    const pantalla = new Mesh(new PlaneGeometry(0.66, 0.4), pantallaMat);
    pantalla.position.set(0, 0.24, -0.02);
    pantalla.rotation.y = Math.PI;
    tapa.add(pantalla);
    tapa.position.set(0, 0.83, 0.2);
    tapa.rotation.x = 0.28;
    puesto.add(tapa);

    // Taza.
    const taza = new Mesh(new CylinderGeometry(0.07, 0.07, 0.14, 10), cuerpoMat);
    taza.position.set(0.85, 0.87, 0.1);
    puesto.add(taza);

    // Silla.
    puesto.add(caja(0.66, 0.08, 0.62, silla, 0, 0.5, -0.9));
    puesto.add(caja(0.66, 0.8, 0.08, silla, 0, 0.92, -1.22));
    puesto.add(caja(0.08, 0.46, 0.08, oscuro, 0, 0.23, -0.9));

    // Robot.
    const robot = new Group();
    robot.position.set(0, 0, -0.85);
    const torso = new Mesh(new CylinderGeometry(0.27, 0.33, 0.62, 8), cuerpoMat);
    torso.position.y = 0.88;
    robot.add(torso);

    const cabeza = new Group();
    cabeza.position.y = 1.44;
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

    const brazoIzq = caja(0.12, 0.12, 0.5, cuerpoMat, -0.34, 0.92, 0.22);
    const brazoDer = caja(0.12, 0.12, 0.5, cuerpoMat, 0.34, 0.92, 0.22);
    robot.add(brazoIzq, brazoDer);
    puesto.add(robot);

    // Aro de selección en el suelo.
    const aro = new Mesh(
        new RingGeometry(1.3, 1.42, 48),
        new MeshBasicMaterial({ color: colorAgente, transparent: true, opacity: 0.9 }),
    );
    aro.rotation.x = -Math.PI / 2;
    aro.position.set(0, 0.03, -0.3);
    aro.visible = false;
    puesto.add(aro);

    puesto.scale.setScalar(escala);
    puesto.position.set(agente.puesto.x, 0, agente.puesto.z);
    puesto.rotation.y = (agente.puesto.giro * Math.PI) / 180;
    puesto.traverse((objeto) => { objeto.userData.agenteId = agente.id; });

    return {
        grupo: puesto,
        cabeza,
        luz,
        brazoIzq,
        brazoDer,
        pantallaMat,
        aro,
        colorAgente,
        fase: Math.random() * Math.PI * 2,
        trabajando: false,
    };
}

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
    sol.position.set(-6, 12, 8);
    escena.add(sol);

    const camara = new PerspectiveCamera(38, 1, 0.1, 200);
    const pizarra = construirSala(escena);

    const puestos = new Map();
    const etiquetas = new Map();
    agentes.forEach((agente) => {
        const puesto = construirPuesto(agente);
        puestos.set(agente.id, puesto);
        escena.add(puesto.grupo);

        const etiqueta = document.createElement('span');
        etiqueta.className = 'etiqueta';
        const punto = document.createElement('span');
        punto.className = 'etiqueta__punto';
        punto.style.background = `var(${agente.token})`;
        const actividad = document.createElement('span');
        actividad.className = 'etiqueta__actividad';
        actividad.hidden = true;
        etiqueta.append(punto, agente.nombre, actividad);
        capaEtiquetas.append(etiqueta);
        etiquetas.set(agente.id, etiqueta);
    });

    const raycaster = new Raycaster();
    const puntero = new Vector2();
    const grupos = [...puestos.values()].map((p) => p.grupo);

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

    const posicion = new Vector3();
    function colocarEtiquetas() {
        const { clientWidth: ancho, clientHeight: alto } = lienzo;
        puestos.forEach((puesto, id) => {
            puesto.cabeza.getWorldPosition(posicion);
            posicion.y += 0.75;
            posicion.project(camara);
            const etiqueta = etiquetas.get(id);
            if (posicion.z > 1) {
                etiqueta.hidden = true;
                return;
            }
            etiqueta.hidden = false;
            const x = ((posicion.x + 1) / 2) * ancho;
            const y = ((1 - posicion.y) / 2) * alto;
            etiqueta.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
        });
    }

    let seleccionado = null;
    let resaltados = null;

    function animar(ms) {
        const t = ms / 1000;
        const quieto = reducirMovimiento.matches;
        puestos.forEach((p) => {
            const activo = p.trabajando && !quieto;
            p.cabeza.position.y = 1.44 + (quieto ? 0 : Math.sin(t * 1.6 + p.fase) * 0.025);
            p.cabeza.rotation.y = quieto ? 0 : Math.sin(t * 0.5 + p.fase) * (p.trabajando ? 0.08 : 0.3);
            p.brazoIzq.position.z = 0.22 + (activo ? Math.sin(t * 14 + p.fase) * 0.035 : 0);
            p.brazoDer.position.z = 0.22 + (activo ? Math.sin(t * 14 + p.fase + Math.PI) * 0.035 : 0);
            const pulso = activo ? 0.75 + Math.sin(t * 5 + p.fase) * 0.25 : 1;
            p.luz.scale.setScalar(p.trabajando ? pulso : 0.7);
            p.pantallaMat.color.copy(p.colorAgente).multiplyScalar(p.trabajando ? 0.85 + (activo ? Math.sin(t * 9 + p.fase) * 0.1 : 0) : 0.25);
        });
        orbita.actualizar(quieto ? 1 : 0.12);
        renderizador.render(escena, camara);
        colocarEtiquetas();
        requestAnimationFrame(animar);
    }
    requestAnimationFrame(animar);

    function pintarSeleccion() {
        puestos.forEach((p, id) => {
            const marcado = id === seleccionado || Boolean(resaltados && resaltados.has(id));
            p.aro.visible = marcado;
            p.aro.material.opacity = id === seleccionado ? 0.95 : 0.55;
            const etiqueta = etiquetas.get(id);
            etiqueta.classList.toggle('is-seleccionada', id === seleccionado);
            etiqueta.classList.toggle('is-atenuada', Boolean(resaltados) && !resaltados.has(id) && id !== seleccionado);
        });
    }

    return {
        seleccionar(id) {
            seleccionado = id;
            const puesto = id && puestos.get(id);
            if (puesto) orbita.enfocar(puesto.grupo.position, 11);
            else if (!resaltados) orbita.general();
            pintarSeleccion();
        },
        resaltar(ids) {
            resaltados = ids ? new Set(ids) : null;
            if (!seleccionado) orbita.general();
            pintarSeleccion();
        },
        marcarTrabajando(idsTrabajando) {
            puestos.forEach((p, id) => {
                p.trabajando = idsTrabajando.has(id);
                etiquetas.get(id).classList.toggle('is-trabajando', p.trabajando);
            });
        },
        /** Texto corto de lo que hace cada agente, como bocadillo sobre su cabeza. */
        marcarActividad(textos) {
            etiquetas.forEach((etiqueta, id) => {
                const actividad = etiqueta.querySelector('.etiqueta__actividad');
                const texto = textos.get(id) || '';
                actividad.textContent = texto;
                actividad.hidden = !texto;
            });
        },
        dibujarPizarra(proyectos) {
            dibujarPizarra(pizarra, proyectos);
        },
    };
}
