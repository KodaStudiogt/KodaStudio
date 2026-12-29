/**
 * js/configuracion/selectores.js
 * Única fuente de verdad para selectores DOM y constantes globales en JS.
 * Dueño: compartido. Se modifica solo por PR avisado (estándar §6.3).
 *
 * Regla 2: JS nunca selecciona elementos por clase visual.
 * Solo por estos data-js-*, por ids reservados o por name de formulario.
 */

export const DOM_SELECTORS = Object.freeze({
    navbar: "#navbar",
    mobileToggle: '[data-js="mobile-toggle"]',
    mobileMenu: '[data-js="mobile-menu"]',
    navLinks: '[data-js="nav-link"]',
    revealItems: '[data-js="reveal"]',
    revealChildren: '[data-js="reveal-child"]',
    servicePills: '[data-js="service-pill"]',
    serviceHiddenInput: '[data-js="service-value"]',
    contactForm: '[data-js="contact-form"]',
    formFeedback: '[data-js="form-feedback"]',
    feedbackText: '[data-js="feedback-text"]',
    formResetBtn: '[data-js="form-reset"]',
    formSubmit: '[data-js="form-submit"]',
    currentYear: '[data-js="current-year"]',
    cookieNotice: '[data-js="cookie-notice"]',
    cookieAccept: '[data-js="cookie-accept"]',
    /* Efectos visuales (CH-014) */
    intro: '[data-js="intro"]',
    introCount: '[data-js="intro-count"]',
    introBar: '[data-js="intro-bar"]',
    hero: '[data-js="hero"]',
    heroTitle: '[data-js="hero-title"]',
    heroLayer: '[data-js="hero-layer"]',
    particles: '[data-js="particles"]',
    scrollProgress: '[data-js="scroll-progress"]',
    ticker: '[data-js="ticker"]',
    litWords: '[data-js="lit-words"]',
    counters: '[data-cuenta]',
    frames: '[data-marco]',
    grid: '[data-js="grid"]',
    gridTarget: '[data-js="grid-target"]',
    risingTitles: '[data-titular]',
    panels: '[data-js="panels"]',
    panel: '[data-js="panel"]',
    panelToggle: '[data-js="panel-toggle"]',
    process: '[data-js="process"]',
    processStack: '[data-js="process-stack"]',
    processLayer: '[data-js="process-layer"]',
    processStep: '[data-js="process-step"]',
    gallery: '[data-js="gallery"]',
    galleryItem: '[data-js="gallery-item"]',
    gallerySheet: '[data-js="gallery-sheet"]',
    galleryInfo: '[data-js="gallery-info"]',
    galleryBackdrop: '[data-js="gallery-backdrop"]',
    galleryMap: '[data-js="gallery-map"]',
    carousel: '[data-js="carousel"]',
    carouselBar: '[data-js="carousel-bar"]',
    carouselMove: '[data-js="carousel-move"]',
    magnetic: '[data-magnetico]',
    rollingLinks: '[data-rueda]',
    tilt: '[data-inclinar]',
    footerGiant: '[data-js="footer-giant"]'
});

/**
 * Clave de almacenamiento local que recuerda que el aviso de cookies ya se cerró.
 * Debe coincidir con la tabla de privacidad.html#cookies.
 */
export const COOKIE_NOTICE_STORAGE_KEY = "kc_aviso_cookies";

/** Edge Function de Supabase (proyecto kodastudio). Local: http://127.0.0.1:54321/functions/v1/contact */
export const CONTACT_ENDPOINT = "https://dglmtxbkfwjchxigmavc.supabase.co/functions/v1/contact";
export const CONTACT_TIMEOUT_MS = 12000;

/**
 * Clases de estado controladas por JS (estándar §3.3).
 * `pending` es una extensión aprobada: permite que el contenido se vea sin JS
 * y solo se oculte cuando el observador ya está activo (mejora progresiva).
 * Ver decisión D-08.
 */
export const STATE_CLASSES = Object.freeze({
    open: "is-open",
    visible: "is-visible",
    selected: "is-selected",
    hidden: "is-hidden",
    error: "has-error",
    pending: "is-pending",
    scrolled: "is-scrolled",
    concealed: "is-concealed",
    ready: "is-ready",
    intro: "con-intro",
    leaving: "is-leaving",
    driven: "is-driven",
    on: "is-on",
    past: "is-past",
    seen: "is-seen",
    rising: "is-rising",
    away: "is-away",
    dragging: "is-dragging"
});

/** Umbral de IntersectionObserver para reveal (spec §3.1). */
export const REVEAL_THRESHOLD = 0.12;

/**
 * Metadatos de validación del formulario. Los `name` son el contrato del
 * estándar §5: deben coincidir con el HTML y con el backend.
 */
export const FORM_FIELDS = Object.freeze([
    { name: "client_name", label: "nombre completo", type: "text", required: true, minLength: 2, maxLength: 120 },
    { name: "client_email", label: "correo corporativo", type: "email", required: true, minLength: 0, maxLength: 254 },
    { name: "project_message", label: "descripción del proyecto", type: "text", required: true, minLength: 10, maxLength: 5000 }
]);
