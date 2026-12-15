/**
 * js/modelos/aviso-cookies.js · Estado del aviso de cookies.
 * Guarda en localStorage (no en una cookie) que el aviso ya se cerró.
 * Si el navegador bloquea el almacenamiento (modo privado estricto), el aviso
 * simplemente vuelve a mostrarse en la siguiente visita.
 */
import { COOKIE_NOTICE_STORAGE_KEY } from "../configuracion/selectores.js";

const KC_ACCEPTED_VALUE = "visto";

export function kc_avisoYaCerrado() {
    try {
        return window.localStorage.getItem(COOKIE_NOTICE_STORAGE_KEY) === KC_ACCEPTED_VALUE;
    } catch {
        return false;
    }
}

export function kc_recordarAvisoCerrado() {
    try {
        window.localStorage.setItem(COOKIE_NOTICE_STORAGE_KEY, KC_ACCEPTED_VALUE);
    } catch {
        // Sin almacenamiento disponible: no se recuerda, pero el aviso se cierra igual.
    }
}
