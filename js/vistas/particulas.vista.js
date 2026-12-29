/**
 * js/vistas/particulas.vista.js
 * Símbolos de código que flotan sobre las bandas oscuras. No se animan solos:
 * suben y giran con el scroll, a distinta profundidad, y se apartan del puntero.
 * Referencia: aserrín de Bán-Tzu y brasas de La Estancia.
 */
import { DOM_SELECTORS } from "../configuracion/selectores.js";
import { registrarEscena, pedirCuadro, PUNTERO_FINO } from "../utilidades/movimiento.js";

const SIMBOLOS = ["{ }", "</>", "✦", "( )", "+", "//", "·", "=>"];
const RADIO = 130;

/** Azar con semilla: el fondo queda igual en cada visita. */
function crearAzar(semilla) {
    let s = semilla;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function iniciarVistaParticulas() {
    document.querySelectorAll(DOM_SELECTORS.particles).forEach((lienzo, indice) => {
        const contexto = lienzo.getContext("2d");
        const seccion = lienzo.parentElement;
        const azar = crearAzar(11 + indice * 31);
        const estilo = getComputedStyle(lienzo);
        const color = estilo.color;
        const fuente = estilo.fontFamily;
        const cantidad = window.innerWidth < 768 ? 22 : 46;
        const particulas = Array.from({ length: cantidad }, () => ({
            x: azar(), y: azar(), z: 0.25 + azar() * 0.75,
            simbolo: SIMBOLOS[Math.floor(azar() * SIMBOLOS.length)],
            angulo: (azar() - 0.5) * 0.9, giro: (azar() - 0.5) * 0.0025, ox: 0, oy: 0
        }));
        const puntero = { x: -9999, y: -9999 };
        let ancho = 0;
        let alto = 0;

        const medir = () => {
            const dpr = Math.min(1.5, window.devicePixelRatio || 1);
            ancho = lienzo.clientWidth;
            alto = lienzo.clientHeight;
            lienzo.width = Math.round(ancho * dpr);
            lienzo.height = Math.round(alto * dpr);
            contexto.setTransform(dpr, 0, 0, dpr, 0, 0);
            contexto.fillStyle = color;
            contexto.textAlign = "center";
            contexto.textBaseline = "middle";
        };
        new ResizeObserver(() => { medir(); pedirCuadro(); }).observe(lienzo);
        medir();

        if (PUNTERO_FINO) {
            seccion.addEventListener("pointermove", (evento) => {
                const r = lienzo.getBoundingClientRect();
                puntero.x = evento.clientX - r.left;
                puntero.y = evento.clientY - r.top;
                pedirCuadro();
            }, { passive: true });
            seccion.addEventListener("pointerleave", () => { puntero.x = puntero.y = -9999; pedirCuadro(); });
        }

        registrarEscena(lienzo, (r, dt) => {
            const desde = -r.top;
            const paso = 1 - Math.exp(-dt * 7);
            let moviendose = false;
            contexto.clearRect(0, 0, ancho, alto);
            particulas.forEach((p) => {
                const x = p.x * ancho;
                const y = (((p.y * alto - desde * p.z * 0.45) % alto) + alto) % alto;
                const dx = x - puntero.x;
                const dy = y - puntero.y;
                const distancia = Math.hypot(dx, dy) || 1;
                const fuerza = distancia < RADIO ? (1 - distancia / RADIO) * 46 : 0;
                const mx = (dx / distancia) * fuerza;
                const my = (dy / distancia) * fuerza;
                p.ox += (mx - p.ox) * paso;
                p.oy += (my - p.oy) * paso;
                if (Math.abs(mx - p.ox) + Math.abs(my - p.oy) > 0.2) moviendose = true;
                contexto.save();
                contexto.translate(x + p.ox, y + p.oy);
                contexto.rotate(p.angulo + desde * p.giro);
                contexto.globalAlpha = 0.1 + p.z * 0.3;
                contexto.font = `500 ${Math.round(9 + p.z * 15)}px ${fuente}`;
                contexto.fillText(p.simbolo, 0, 0);
                contexto.restore();
            });
            return moviendose;
        });
    });
}
