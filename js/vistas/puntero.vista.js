/**
 * js/vistas/puntero.vista.js
 * Respuestas al puntero: botones magnéticos, enlaces del menú que ruedan,
 * fichas que se inclinan y luz sobre la marca del pie. Solo con ratón.
 * Referencia: La Estancia y Bán-Tzu.
 */
import { DOM_SELECTORS } from "../configuracion/selectores.js";

/** Posición del puntero dentro del elemento, de -0.5 a 0.5. */
function posicion(evento, elemento) {
    const r = elemento.getBoundingClientRect();
    return { x: (evento.clientX - r.left) / r.width - 0.5, y: (evento.clientY - r.top) / r.height - 0.5 };
}

export function iniciarVistaPuntero() {
    document.querySelectorAll(DOM_SELECTORS.magnetic).forEach((boton) => {
        boton.addEventListener("pointermove", (evento) => {
            const p = posicion(evento, boton);
            boton.style.transform = `translate(${(p.x * 18).toFixed(1)}px, ${(p.y * 12).toFixed(1)}px)`;
        });
        boton.addEventListener("pointerleave", () => { boton.style.transform = ""; });
    });

    document.querySelectorAll(DOM_SELECTORS.rollingLinks).forEach((enlace) => {
        const interior = document.createElement("span");
        interior.className = "rueda";
        interior.dataset.texto = enlace.textContent;
        interior.textContent = enlace.textContent;
        enlace.replaceChildren(interior);
    });

    document.querySelectorAll(DOM_SELECTORS.tilt).forEach((ficha) => {
        ficha.addEventListener("pointermove", (evento) => {
            const p = posicion(evento, ficha);
            ficha.style.transform = `perspective(900px) rotateX(${(-p.y * 7).toFixed(2)}deg) rotateY(${(p.x * 7).toFixed(2)}deg)`;
        });
        ficha.addEventListener("pointerleave", () => { ficha.style.transform = ""; });
    });

    const marca = document.querySelector(DOM_SELECTORS.footerGiant);
    if (!marca) return;
    const luz = document.createElement("span");
    luz.className = "footer__glow";
    luz.textContent = marca.textContent;
    marca.append(luz);
    marca.addEventListener("pointermove", (evento) => {
        const r = marca.getBoundingClientRect();
        luz.style.clipPath = `circle(7rem at ${evento.clientX - r.left}px ${evento.clientY - r.top}px)`;
    });
    marca.addEventListener("pointerleave", () => { luz.style.clipPath = ""; });
}
