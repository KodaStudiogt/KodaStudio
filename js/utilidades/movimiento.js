/**
 * js/utilidades/movimiento.js
 * Base común de los efectos ligados al scroll.
 * Hay un solo bucle para toda la página: solo trabaja con las escenas que están
 * en pantalla, primero lee todas las posiciones y después escribe, y se detiene
 * cuando nada se mueve. El scroll siempre es el del navegador.
 */

export const HAY_MOVIMIENTO = document.documentElement.classList.contains("con-movimiento");
/** Falso en pantallas bajas: ahí las escenas fijas se muestran como lista. */
export const hayEscenas = () => document.documentElement.classList.contains("con-escenas");
/** Quita los estilos que dejó una escena para volver a la versión en lista. */
export const limpiarEstilos = (elementos) => elementos.forEach((elemento) => {
    elemento.style.transform = "";
    elemento.style.opacity = "";
});
export const PUNTERO_FINO = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export const limitar = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
/** Lleva v del rango [a, b] al rango [c, d], sin salirse. */
export const rango = (v, a, b, c = 0, d = 1) => c + (d - c) * limitar((v - a) / (b - a));
export const suavizar = (t) => t * t * (3 - 2 * t);

const escenas = new Map();
let cuadro = 0;
let previo = 0;

function pintar(ahora) {
    cuadro = 0;
    const dt = limitar((ahora - previo) / 1000, 0.001, 0.05);
    previo = ahora;
    const activas = [...escenas.values()].filter((e) => e.visible);
    const medidas = activas.map((e) => e.elemento.getBoundingClientRect());
    let seguir = false;
    activas.forEach((e, i) => { if (e.dibujar(medidas[i], dt) === true) seguir = true; });
    if (seguir) pedirCuadro();
}

export function pedirCuadro() {
    if (cuadro) return;
    if (performance.now() - previo > 100) previo = performance.now() - 16;
    cuadro = window.requestAnimationFrame(pintar);
}

const observador = "IntersectionObserver" in window
    ? new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            const escena = escenas.get(entrada.target);
            escena.visible = entrada.isIntersecting;
            if (!entrada.isIntersecting && escena.alSalir) escena.alSalir();
        });
        pedirCuadro();
    }, { rootMargin: "10% 0px" })
    : null;

/**
 * Registra una escena. `dibujar(rect, dt)` corre en cada cuadro con scroll
 * mientras se ve; si devuelve true pide otro cuadro (para terminar un suavizado).
 */
export function registrarEscena(elemento, dibujar, alSalir) {
    if (!elemento || !observador) return;
    if (!escenas.size) {
        window.addEventListener("scroll", pedirCuadro, { passive: true });
        window.addEventListener("resize", pedirCuadro);
    }
    escenas.set(elemento, { elemento, dibujar, alSalir, visible: false });
    observador.observe(elemento);
}

/** Ejecuta `accion(elemento)` una sola vez, cuando el elemento entra en pantalla. */
export function alEntrar(elementos, accion, umbral = 0.25) {
    const io = new IntersectionObserver((entradas) => entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        io.unobserve(entrada.target);
        accion(entrada.target);
    }), { threshold: umbral });
    elementos.forEach((elemento) => io.observe(elemento));
}
