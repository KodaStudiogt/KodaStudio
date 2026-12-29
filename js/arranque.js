/**
 * js/arranque.js · Script clásico y mínimo en <head>.
 * Marca en <html> si habrá movimiento, antes de pintar, para que la entrada no
 * parpadee. Sin JS o con "reducir movimiento" no se marca nada y la página se
 * muestra completa y quieta.
 */
(function () {
    var raiz = document.documentElement;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    raiz.classList.add("con-movimiento");
    // Las escenas fijas (proceso y proyectos) necesitan alto; en pantallas bajas van en lista.
    // Se revisa al cargar y al girar el teléfono, no con cada cambio de la barra del navegador.
    var alto = window.matchMedia("(min-width: 60.01rem) and (min-height: 35rem), (max-width: 60rem) and (min-height: 38rem)");
    function revisarEscenas() { raiz.classList.toggle("con-escenas", alto.matches); }
    revisarEscenas();
    window.matchMedia("(orientation: portrait)").addEventListener("change", revisarEscenas);
    // La pantalla de entrada sale una vez por visita y no estorba a quien llega a una sección concreta.
    try {
        if (!location.hash && !sessionStorage.getItem("kc_intro")) {
            raiz.classList.add("con-intro");
            sessionStorage.setItem("kc_intro", "1");
        }
    } catch (error) { /* sin almacenamiento no hay pantalla de entrada */ }
})();
