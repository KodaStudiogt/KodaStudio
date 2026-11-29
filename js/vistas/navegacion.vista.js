/** js/vistas/navegacion.vista.js · Eventos y presentación de navegación. */
import { DOM_SELECTORS, STATE_CLASSES } from "../configuracion/selectores.js";
/* Complemento exacto del corte móvil de adaptable.css (max-width: 48rem): a 768 px es móvil. */
const DESKTOP_QUERY = "not all and (max-width: 48rem)";
const FOCUSABLE = "a[href], button:not([disabled])";
export function iniciarVistaNavegacion() {
    const kc_navbar = document.querySelector(DOM_SELECTORS.navbar);
    if (kc_navbar) {
        let kc_scrollFrame = 0;
        const kc_updateScrolled = () => {
            kc_scrollFrame = 0;
            kc_navbar.classList.toggle(STATE_CLASSES.scrolled, window.scrollY > 8);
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
    /* Lo que queda fuera de la barra (main, pie…) se vuelve inert mientras el menú está abierto. */
    const kc_header = kc_navbar || toggle.closest("header");
    function establecerFondoInerte(kc_isInert) {
        Array.from(document.body.children).forEach((kc_node) => {
            if (kc_node === kc_header || kc_node.tagName === "SCRIPT") return;
            kc_node.inert = kc_isInert;
        });
    }
    /* El foco circula entre el botón (que cierra) y los enlaces del menú. */
    function elementosEnfocables() { return [toggle, ...menu.querySelectorAll(FOCUSABLE)]; }
    function setOpen(isOpen) {
        menu.classList.toggle(STATE_CLASSES.open, isOpen);
        document.documentElement.classList.toggle(STATE_CLASSES.menuOpen, isOpen);
        establecerFondoInerte(isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
        toggle.setAttribute("aria-label", isOpen ? "Cerrar menú de navegación" : "Abrir menú de navegación");
    }
    function isOpen() { return toggle.getAttribute("aria-expanded") === "true"; }
    function atraparFoco(event) {
        const kc_items = elementosEnfocables();
        const kc_first = kc_items[0];
        const kc_last = kc_items[kc_items.length - 1];
        const kc_index = kc_items.indexOf(document.activeElement);
        if (kc_index === -1) {
            event.preventDefault();
            (event.shiftKey ? kc_last : kc_first).focus();
        } else if (event.shiftKey && kc_index === 0) {
            event.preventDefault();
            kc_last.focus();
        } else if (!event.shiftKey && kc_index === kc_items.length - 1) {
            event.preventDefault();
            kc_first.focus();
        }
    }
    toggle.addEventListener("click", () => setOpen(!isOpen()));
    links.forEach((link) => link.addEventListener("click", () => { if (isOpen()) setOpen(false); }));
    document.addEventListener("keydown", (event) => {
        if (!isOpen()) return;
        if (event.key === "Tab") { atraparFoco(event); return; }
        if (event.key !== "Escape") return;
        setOpen(false);
        toggle.focus();
    });
    const desktopQuery = window.matchMedia(DESKTOP_QUERY);
    desktopQuery.addEventListener("change", (event) => { if (event.matches && isOpen()) setOpen(false); });
}
