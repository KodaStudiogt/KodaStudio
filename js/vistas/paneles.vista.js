/**
 * js/vistas/paneles.vista.js
 * Servicios como paneles que se expanden. Funciona con puntero, toque y teclado;
 * no depende del movimiento. Referencia: paneles de La Estancia.
 */
import { DOM_SELECTORS, STATE_CLASSES } from "../configuracion/selectores.js";
import { PUNTERO_FINO } from "../utilidades/movimiento.js";

export function iniciarVistaPaneles() {
    const grupo = document.querySelector(DOM_SELECTORS.panels);
    if (!grupo) return;
    const paneles = [...grupo.querySelectorAll(DOM_SELECTORS.panel)];
    const boton = (panel) => panel.querySelector(DOM_SELECTORS.panelToggle);
    const activar = (activo) => paneles.forEach((panel) => {
        panel.classList.toggle(STATE_CLASSES.open, panel === activo);
        boton(panel).setAttribute("aria-expanded", String(panel === activo));
    });
    grupo.classList.add(STATE_CLASSES.ready);
    paneles.forEach((panel) => {
        boton(panel).addEventListener("click", () => activar(panel));
        if (PUNTERO_FINO) panel.addEventListener("pointerenter", () => activar(panel));
    });
    activar(paneles[0]);
}
