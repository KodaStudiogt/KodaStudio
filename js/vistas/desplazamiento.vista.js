/**
 * js/vistas/desplazamiento.vista.js
 * Efectos pequeños ligados al scroll: barra de progreso, cinta que acelera,
 * palabras que se encienden, cifras que cuentan, marcos que se dibujan y
 * retícula que se abre. Referencia: La Estancia y Bán-Tzu.
 */
import { DOM_SELECTORS, STATE_CLASSES } from "../configuracion/selectores.js";
import { partirTexto } from "../utilidades/partir-texto.js";
import { registrarEscena, alEntrar, rango } from "../utilidades/movimiento.js";

function progreso() {
    const barra = document.querySelector(DOM_SELECTORS.scrollProgress);
    if (!barra) return;
    registrarEscena(document.body, (r) => {
        const total = r.height - window.innerHeight;
        barra.style.transform = `scaleX(${total > 0 ? rango(-r.top, 0, total).toFixed(4) : 0})`;
    });
}

/** Avanza sola y se acelera con la velocidad del scroll. */
function cinta() {
    const banda = document.querySelector(DOM_SELECTORS.ticker);
    if (!banda) return;
    const pista = banda.firstElementChild;
    pista.classList.add(STATE_CLASSES.driven);
    let x = 0;
    let velocidad = 0;
    let ultimo = window.scrollY;
    let mitad = pista.scrollWidth / 2;
    new ResizeObserver(() => { mitad = pista.scrollWidth / 2; }).observe(pista);
    registrarEscena(banda, (r, dt) => {
        const salto = Math.min(120, Math.abs(window.scrollY - ultimo));
        ultimo = window.scrollY;
        velocidad += (salto / dt - velocidad) * Math.min(1, dt * 6);
        x = (x + (45 + velocidad * 0.3) * dt) % mitad;
        pista.style.transform = `translate3d(${(-x).toFixed(1)}px, 0, 0)`;
        return true;
    }, () => { ultimo = window.scrollY; velocidad = 0; });
}

function palabras() {
    document.querySelectorAll(DOM_SELECTORS.litWords).forEach((texto) => {
        const piezas = partirTexto(texto);
        texto.classList.add(STATE_CLASSES.ready);
        let previas = -1;
        registrarEscena(texto, (r) => {
            const alto = window.innerHeight;
            const encendidas = Math.round(rango(alto * 0.85 - r.top, 0, r.height + alto * 0.3) * piezas.length);
            if (encendidas === previas) return;
            previas = encendidas;
            piezas.forEach((pieza, i) => pieza.classList.toggle(STATE_CLASSES.on, i < encendidas));
        });
    });
}

function cifras() {
    alEntrar(document.querySelectorAll(DOM_SELECTORS.counters), (cifra) => {
        const final = Number(cifra.dataset.cuenta);
        const inicio = performance.now();
        const paso = (ahora) => {
            const k = Math.min(1, Math.max(0, (ahora - inicio) / 1200));
            cifra.textContent = String(Math.round(final * (1 - (1 - k) ** 3)));
            if (k < 1) window.requestAnimationFrame(paso);
        };
        window.requestAnimationFrame(paso);
    }, 0.6);
}

function marcos() {
    const cuadros = document.querySelectorAll(DOM_SELECTORS.frames);
    cuadros.forEach((cuadro) => {
        const marco = document.createElement("span");
        marco.className = "marco";
        marco.setAttribute("aria-hidden", "true");
        marco.append(...Array.from({ length: 4 }, () => document.createElement("i")));
        cuadro.prepend(marco);
    });
    alEntrar(cuadros, (cuadro) => cuadro.classList.add(STATE_CLASSES.seen), 0.35);
}

/** Cuatro líneas que parten del centro y terminan enmarcando el titular. */
function reticula() {
    document.querySelectorAll(DOM_SELECTORS.grid).forEach((red) => {
        const [v1, v2, h1, h2] = red.children;
        const titular = red.parentElement.querySelector(DOM_SELECTORS.gridTarget);
        let caja = null;
        const medir = () => {
            const r = red.getBoundingClientRect();
            const t = titular.getBoundingClientRect();
            caja = { cx: r.width / 2, cy: t.top - r.top + t.height / 2,
                x1: Math.max(8, t.left - r.left - 28), x2: Math.min(r.width - 8, t.right - r.left + 28),
                y1: t.top - r.top - 24, y2: t.bottom - r.top + 24 };
        };
        new ResizeObserver(() => { caja = null; }).observe(red);
        registrarEscena(red, () => {
            if (!caja) medir();
            const avance = rango(titular.getBoundingClientRect().top, window.innerHeight * 0.95, window.innerHeight * 0.4);
            const g = 1 - (1 - avance) ** 2;
            const { cx, cy, x1, x2, y1, y2 } = caja;
            red.style.opacity = g.toFixed(3);
            v1.style.transform = `translate3d(${(cx + (x1 - cx) * g).toFixed(1)}px, 0, 0)`;
            v2.style.transform = `translate3d(${(cx + (x2 - cx) * g).toFixed(1)}px, 0, 0)`;
            h1.style.transform = `translate3d(0, ${(cy + (y1 - cy) * g).toFixed(1)}px, 0)`;
            h2.style.transform = `translate3d(0, ${(cy + (y2 - cy) * g).toFixed(1)}px, 0)`;
        });
    });
}

function titulares() {
    const lista = document.querySelectorAll(DOM_SELECTORS.risingTitles);
    lista.forEach((titular) => { partirTexto(titular, "letras"); titular.classList.add(STATE_CLASSES.rising); });
    alEntrar(lista, (titular) => titular.classList.add(STATE_CLASSES.seen), 0.4);
}

export function iniciarVistaDesplazamiento() {
    [titulares, progreso, cinta, palabras, cifras, marcos, reticula].forEach((efecto) => efecto());
}
