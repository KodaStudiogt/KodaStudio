/**
 * js/vistas/galeria.vista.js
 * Proyectos en profundidad: el de enfrente crece y se desvanece al pasar junto a
 * la cámara mientras el siguiente llega del fondo. El puntero inclina la lámina.
 * Referencia: "Los más elegidos" de Bán-Tzu.
 */
import { DOM_SELECTORS, STATE_CLASSES } from "../configuracion/selectores.js";
import { registrarEscena, pedirCuadro, limitar, rango, hayEscenas, limpiarEstilos, PUNTERO_FINO } from "../utilidades/movimiento.js";

export function iniciarVistaGaleria() {
    const galeria = document.querySelector(DOM_SELECTORS.gallery);
    if (!galeria) return;
    const proyectos = [...galeria.querySelectorAll(DOM_SELECTORS.galleryItem)].map((elemento, i, todos) => {
        elemento.style.zIndex = String(todos.length - i);
        return {
            elemento,
            lamina: elemento.querySelector(DOM_SELECTORS.gallerySheet),
            ficha: elemento.querySelector(DOM_SELECTORS.galleryInfo)
        };
    });
    const fondos = [...galeria.querySelectorAll(DOM_SELECTORS.galleryBackdrop)];
    const mapa = [...galeria.querySelectorAll(DOM_SELECTORS.galleryMap)];
    const ultimo = proyectos.length - 1;
    const puntero = { x: 0, y: 0, sx: 0, sy: 0 };
    let camara = null;
    let frente = -1;

    const recorrido = () => galeria.offsetHeight - window.innerHeight;
    const irA = (i) => window.scrollTo({
        top: galeria.getBoundingClientRect().top + window.scrollY + (recorrido() * i) / ultimo,
        behavior: "smooth"
    });
    mapa.forEach((boton, i) => boton.addEventListener("click", () => irA(i)));
    // Con teclado, enfocar un enlace de otro proyecto lleva la galería hasta él.
    proyectos.forEach(({ elemento }, i) => elemento.addEventListener("focusin", () => { if (hayEscenas() && i !== frente) irA(i); }));

    if (PUNTERO_FINO) {
        galeria.addEventListener("pointermove", (evento) => {
            puntero.x = (evento.clientX / window.innerWidth) * 2 - 1;
            puntero.y = (evento.clientY / window.innerHeight) * 2 - 1;
            pedirCuadro();
        }, { passive: true });
        galeria.addEventListener("pointerleave", () => { puntero.x = puntero.y = 0; pedirCuadro(); });
    }

    registrarEscena(galeria, (r, dt) => {
        if (!hayEscenas()) {
            limpiarEstilos(proyectos.flatMap(({ lamina, ficha }) => [lamina, ficha]));
            camara = null;
            return false;
        }
        const avance = limitar(-r.top / Math.max(1, recorrido())) * ultimo;
        // Cada proyecto descansa un momento de frente antes de dar paso al siguiente.
        const base = Math.min(ultimo - 1, Math.floor(avance));
        const meta = base + rango(avance - base, 0.22, 0.78);
        camara = camara === null ? meta : camara + (meta - camara) * (1 - Math.exp(-dt / 0.14));
        if (Math.abs(meta - camara) < 0.0008) camara = meta;
        const k = Math.min(1, dt * 6);
        puntero.sx += (puntero.x - puntero.sx) * k;
        puntero.sy += (puntero.y - puntero.sy) * k;

        proyectos.forEach(({ elemento, lamina, ficha }, i) => {
            const d = camara - i;
            const visible = d > -1 && d < 0.8;
            elemento.classList.toggle(STATE_CLASSES.away, !visible);
            if (!visible) return;
            const z = d > 0 ? d * 760 : d * 1300;
            lamina.style.opacity = (d > 0 ? limitar(1 - d * 1.35) : limitar(1 + d * 1.1)).toFixed(3);
            lamina.style.transform = `perspective(1400px) translate3d(${(d * (i % 2 ? 90 : -90)).toFixed(1)}px, ${(-d * 20).toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${(-puntero.sy * 3).toFixed(2)}deg) rotateY(${(puntero.sx * 4).toFixed(2)}deg)`;
            const texto = limitar(1 - Math.abs(d) * 3.2);
            ficha.style.opacity = texto.toFixed(3);
            ficha.style.transform = `translate3d(0, ${(-d * 70).toFixed(1)}px, 0)`;
        });
        fondos.forEach((fondo, i) => { fondo.style.opacity = i === 0 ? "1" : limitar(1 + camara - i).toFixed(3); });

        const cerca = Math.round(camara);
        if (cerca !== frente) {
            frente = cerca;
            proyectos.forEach(({ elemento }, i) => elemento.classList.toggle(STATE_CLASSES.on, i === cerca));
            mapa.forEach((boton, i) => boton.setAttribute("aria-current", String(i === cerca)));
        }
        return camara !== meta || Math.abs(puntero.x - puntero.sx) + Math.abs(puntero.y - puntero.sy) > 0.004;
    }, () => { camara = null; });
}
