/** js/controladores/aviso-cookies.controlador.js · Flujo del aviso de cookies. */
import { kc_avisoYaCerrado, kc_recordarAvisoCerrado } from "../modelos/aviso-cookies.js";
import { crearVistaAvisoCookies } from "../vistas/aviso-cookies.vista.js";

export function iniciarAvisoCookies() {
    const kc_vista = crearVistaAvisoCookies();
    if (!kc_vista || kc_avisoYaCerrado()) return;
    kc_vista.mostrar();
    kc_vista.aceptar.addEventListener("click", () => {
        kc_recordarAvisoCerrado();
        kc_vista.ocultar();
    });
}
