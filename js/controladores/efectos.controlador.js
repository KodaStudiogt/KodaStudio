/**
 * js/controladores/efectos.controlador.js · Inicializa los efectos visuales.
 * Cada efecto va aislado: si uno falla, la página y el formulario siguen igual.
 */
import { HAY_MOVIMIENTO, PUNTERO_FINO } from "../utilidades/movimiento.js";
import { iniciarVistaPaneles } from "../vistas/paneles.vista.js";
import { iniciarVistaCarrusel } from "../vistas/carrusel.vista.js";
import { iniciarVistaPortada } from "../vistas/portada.vista.js";
import { iniciarVistaParticulas } from "../vistas/particulas.vista.js";
import { iniciarVistaDesplazamiento } from "../vistas/desplazamiento.vista.js";
import { iniciarVistaProceso } from "../vistas/proceso.vista.js";
import { iniciarVistaGaleria } from "../vistas/galeria.vista.js";
import { iniciarVistaPuntero } from "../vistas/puntero.vista.js";

function intentar(efecto) {
    try { efecto(); } catch (error) { console.error("Efecto visual no disponible:", error); }
}

export function iniciarEfectos() {
    [iniciarVistaPaneles, iniciarVistaCarrusel].forEach(intentar);
    if (!HAY_MOVIMIENTO) return;
    [iniciarVistaPortada, iniciarVistaParticulas, iniciarVistaDesplazamiento, iniciarVistaProceso, iniciarVistaGaleria].forEach(intentar);
    if (PUNTERO_FINO) intentar(iniciarVistaPuntero);
}
