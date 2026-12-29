/**
 * js/vistas/proceso.vista.js
 * Escena fija: al bajar, las capas de un proyecto se arman una sobre otra en 3D
 * y al final giran de frente como la página terminada.
 * Referencia: el mueble de Bán-Tzu que entra, gira y se arma.
 */
import { DOM_SELECTORS, STATE_CLASSES } from "../configuracion/selectores.js";
import { registrarEscena, limitar, rango, suavizar, hayEscenas, limpiarEstilos } from "../utilidades/movimiento.js";

const ARMADO = 0.74; // parte del recorrido en que entran las capas; el resto es el giro final

export function iniciarVistaProceso() {
    const seccion = document.querySelector(DOM_SELECTORS.process);
    if (!seccion) return;
    const conjunto = seccion.querySelector(DOM_SELECTORS.processStack);
    const capas = [...seccion.querySelectorAll(DOM_SELECTORS.processLayer)];
    const pasos = [...seccion.querySelectorAll(DOM_SELECTORS.processStep)];
    let mostrado = null;
    let activo = -1;

    registrarEscena(seccion, (r, dt) => {
        if (!hayEscenas()) { limpiarEstilos([conjunto, ...capas]); mostrado = null; return false; }
        const meta = limitar(-r.top / Math.max(1, r.height - window.innerHeight));
        mostrado = mostrado === null ? meta : mostrado + (meta - mostrado) * (1 - Math.exp(-dt / 0.12));
        if (Math.abs(meta - mostrado) < 0.0005) mostrado = meta;
        const giro = suavizar(rango(mostrado, ARMADO, 0.95));
        const separacion = Math.min(74, conjunto.clientWidth * 0.17) * (1 - giro);

        conjunto.style.transform = `rotateX(${(56 * (1 - giro)).toFixed(2)}deg) rotateZ(${((-40 + mostrado * 14) * (1 - giro)).toFixed(2)}deg) scale(${(0.8 + giro * 0.2).toFixed(3)})`;
        capas.forEach((capa, i) => {
            const inicio = (i / capas.length) * ARMADO - 0.06;
            const entra = i === 0 ? 1 : suavizar(rango(mostrado, inicio, inicio + 0.15));
            const z = (i - 1.5) * separacion + i + (1 - entra) * conjunto.clientWidth * 0.42;
            capa.style.transform = `translateZ(${z.toFixed(1)}px)`;
            capa.style.opacity = entra.toFixed(3);
        });

        const paso = Math.min(pasos.length - 1, Math.floor(mostrado / (ARMADO / pasos.length)));
        if (paso !== activo) {
            activo = paso;
            pasos.forEach((elemento, i) => {
                elemento.classList.toggle(STATE_CLASSES.on, i === paso);
                elemento.classList.toggle(STATE_CLASSES.past, i < paso);
            });
        }
        return mostrado !== meta;
    }, () => { mostrado = null; });
}
