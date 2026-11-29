/**
 * oficina/js/colores.js
 * Lee los tokens de css/base/variables.css como colores que Three.js entiende.
 * Así la escena 3D no escribe ningún hex propio.
 */

let sonda = null;

export function leerToken(nombre) {
    if (!sonda) {
        sonda = document.createElement('span');
        sonda.hidden = true;
        document.body.append(sonda);
    }
    sonda.style.color = '';
    sonda.style.color = `var(${nombre})`;
    return getComputedStyle(sonda).color; // siempre "rgb(r, g, b)"
}
