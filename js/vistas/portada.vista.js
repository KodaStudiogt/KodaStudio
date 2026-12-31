/**
 * js/vistas/portada.vista.js
 * Pantalla de entrada (contador y cortina), titular cuyas letras se acomodan y
 * salida de la portada al bajar. Referencia: Bán-Tzu y La Estancia.
 */
import { DOM_SELECTORS, STATE_CLASSES } from "../configuracion/selectores.js";
import { partirTexto } from "../utilidades/partir-texto.js";
import { registrarEscena, rango } from "../utilidades/movimiento.js";

const DURACION_INTRO = 900;
const raiz = document.documentElement;

function mostrar() { raiz.classList.add(STATE_CLASSES.ready); }

function iniciarIntro() {
    const intro = document.querySelector(DOM_SELECTORS.intro);
    if (!intro || !raiz.classList.contains(STATE_CLASSES.intro)) {
        raiz.classList.remove(STATE_CLASSES.intro);
        mostrar();
        return;
    }
    const contador = intro.querySelector(DOM_SELECTORS.introCount);
    const barra = intro.querySelector(DOM_SELECTORS.introBar);
    const inicio = performance.now();
    const paso = (ahora) => {
        const avance = Math.min(1, Math.max(0, (ahora - inicio) / DURACION_INTRO));
        contador.textContent = String(Math.round(avance * 100));
        barra.style.transform = `scaleX(${avance})`;
        if (avance < 1) { window.requestAnimationFrame(paso); return; }
        intro.classList.add(STATE_CLASSES.leaving);
        mostrar();
        window.setTimeout(() => raiz.classList.remove(STATE_CLASSES.intro), 1000);
    };
    window.requestAnimationFrame(paso);
}

/** Cada letra parte cerca del centro del titular y viaja a su lugar. */
function prepararTitular(titular) {
    const letras = partirTexto(titular, "letras");
    const caja = titular.getBoundingClientRect();
    const cx = caja.left + caja.width / 2;
    const cy = caja.top + caja.height / 2;
    letras
        .map((letra) => letra.getBoundingClientRect())
        .forEach((r, i) => {
            letras[i].style.setProperty("--dx", `${((cx - r.left - r.width / 2) * 0.55).toFixed(1)}px`);
            letras[i].style.setProperty("--dy", `${((cy - r.top - r.height / 2) * 0.5).toFixed(1)}px`);
            letras[i].style.setProperty("--az", (((i * 37) % 17) / 17).toFixed(2));
        });
}

export function iniciarVistaPortada() {
    const portada = document.querySelector(DOM_SELECTORS.hero);
    if (portada) {
        prepararTitular(portada.querySelector(DOM_SELECTORS.heroTitle));
        const capas = [...portada.querySelectorAll(DOM_SELECTORS.heroLayer)];
        registrarEscena(portada, (r) => {
            const bajado = Math.max(0, -r.top);
            capas.forEach((capa) => {
                capa.style.transform = `translate3d(0, ${(bajado * Number(capa.dataset.velocidad)).toFixed(1)}px, 0)`;
                capa.style.opacity = rango(bajado, r.height * 0.25, r.height * 0.8, 1, 0).toFixed(3);
            });
        });
    }
    iniciarIntro();
}
