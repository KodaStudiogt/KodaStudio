/**
 * js/vistas/carrusel.vista.js
 * Carrusel con desplazamiento nativo que además se arrastra con el ratón, con
 * barra de avance y botones. Referencia: sedes y galería de La Estancia.
 */
import { DOM_SELECTORS, STATE_CLASSES } from "../configuracion/selectores.js";
import { HAY_MOVIMIENTO } from "../utilidades/movimiento.js";

export function iniciarVistaCarrusel() {
    const pista = document.querySelector(DOM_SELECTORS.carousel);
    if (!pista) return;
    const barra = document.querySelector(DOM_SELECTORS.carouselBar);
    const botones = [...document.querySelectorAll(DOM_SELECTORS.carouselMove)];

    const actualizar = () => {
        const maximo = pista.scrollWidth - pista.clientWidth;
        const parte = pista.clientWidth / pista.scrollWidth;
        const avance = maximo > 0 ? pista.scrollLeft / maximo : 0;
        barra.style.transform = `translateX(${(avance * (1 - parte) * 100).toFixed(2)}%) scaleX(${parte.toFixed(4)})`;
        botones.forEach((boton) => {
            boton.disabled = Number(boton.dataset.direccion) < 0 ? pista.scrollLeft < 4 : pista.scrollLeft > maximo - 4;
        });
    };
    pista.addEventListener("scroll", actualizar, { passive: true });
    new ResizeObserver(actualizar).observe(pista);
    actualizar();

    botones.forEach((boton) => boton.addEventListener("click", () => {
        const ficha = pista.firstElementChild.getBoundingClientRect().width;
        pista.scrollBy({ left: Number(boton.dataset.direccion) * ficha, behavior: HAY_MOVIMIENTO ? "smooth" : "auto" });
    }));

    let origen = null;
    pista.addEventListener("pointerdown", (evento) => {
        if (evento.pointerType !== "mouse" || evento.button !== 0) return;
        origen = { x: evento.clientX, desde: pista.scrollLeft };
    });
    window.addEventListener("pointermove", (evento) => {
        if (!origen) return;
        const distancia = evento.clientX - origen.x;
        if (Math.abs(distancia) > 5) pista.classList.add(STATE_CLASSES.dragging);
        pista.scrollLeft = origen.desde - distancia;
    });
    const soltar = () => { origen = null; pista.classList.remove(STATE_CLASSES.dragging); };
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
}
