/** js/vistas/aviso-cookies.vista.js · Presentación DOM del aviso de cookies. */
import { DOM_SELECTORS } from "../configuracion/selectores.js";

export function crearVistaAvisoCookies() {
    const kc_notice = document.querySelector(DOM_SELECTORS.cookieNotice);
    const kc_accept = document.querySelector(DOM_SELECTORS.cookieAccept);
    if (!kc_notice || !kc_accept) return null;

    function mostrar() { kc_notice.hidden = false; }
    function ocultar() { kc_notice.hidden = true; }

    return { aceptar: kc_accept, mostrar, ocultar };
}
