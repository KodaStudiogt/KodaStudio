/** js/vistas/navegacion.vista.js · Eventos y presentación de navegación. */
import { DOM_SELECTORS, STATE_CLASSES } from "../configuracion/selectores.js";
const DESKTOP_QUERY = "(min-width: 48rem)";
export function iniciarVistaNavegacion() {
    const kc_navbar = document.querySelector(DOM_SELECTORS.navbar);
    if (kc_navbar) {
        let kc_scrollFrame = 0;
        let kc_lastY = window.scrollY;
        const kc_updateScrolled = () => {
            kc_scrollFrame = 0;
            kc_navbar.classList.toggle(STATE_CLASSES.scrolled, window.scrollY > 8);
            // Se esconde al bajar y vuelve al subir; nunca con el menú móvil abierto.
            const kc_y = window.scrollY;
            const kc_menuOpen = Boolean(kc_navbar.querySelector(`${DOM_SELECTORS.mobileMenu}.${STATE_CLASSES.open}`));
            if (Math.abs(kc_y - kc_lastY) > 4) {
                kc_navbar.classList.toggle(STATE_CLASSES.concealed, kc_y > kc_lastY && kc_y > 320 && !kc_menuOpen);
                kc_lastY = kc_y;
            }
        };
        window.addEventListener("scroll", () => {
            if (!kc_scrollFrame) kc_scrollFrame = window.requestAnimationFrame(kc_updateScrolled);
        }, { passive: true });
        kc_updateScrolled();
    }
    const toggle = document.querySelector(DOM_SELECTORS.mobileToggle);
    const menu = document.querySelector(DOM_SELECTORS.mobileMenu);
    if (!toggle || !menu) return;
    const links = document.querySelectorAll(DOM_SELECTORS.navLinks);
    function setOpen(isOpen) {
        menu.classList.toggle(STATE_CLASSES.open, isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación");
    }
    function isOpen() { return toggle.getAttribute("aria-expanded") === "true"; }
    toggle.addEventListener("click", () => setOpen(!isOpen()));
    links.forEach((link) => link.addEventListener("click", () => { if (isOpen()) setOpen(false); }));
    document.addEventListener("keydown", (event) => {
        if (event.key !== "Escape" || !isOpen()) return;
        setOpen(false);
        toggle.focus();
    });
    const desktopQuery = window.matchMedia(DESKTOP_QUERY);
    desktopQuery.addEventListener("change", (event) => { if (event.matches) setOpen(false); });
}
