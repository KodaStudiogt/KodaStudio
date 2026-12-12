/**
 * Prueba en navegadores de teléfono (Playwright, Chromium) con las 4 personas web
 * de mobile-agent-testers adaptadas a Guatemala.
 * Uso: node prueba-moviles.cjs <url-base> <carpeta-capturas>
 * La URL debe servir el sitio con las cabeceras de vercel.json (preview de Vercel o
 * el servidor local de prueba). El endpoint del formulario se simula: no se envía nada real.
 */
const { chromium, devices } = require("playwright");

const BASE = process.argv[2] || "http://localhost:8000/";
const OUT = process.argv[3] || "capturas";
const PERSONAS = [
  { id: "tomas", device: "iPhone SE", theme: "light", motion: "no-preference" },
  { id: "amelia", device: "Pixel 7", theme: "dark", motion: "no-preference" },
  { id: "lena", device: "iPhone 15 Pro Max", theme: "light", motion: "reduce" },
  { id: "arjun", device: "Galaxy S24", theme: "light", motion: "no-preference", contrast: "more" },
];
const ENDPOINT = "**/functions/v1/contact";

(async () => {
  const browser = await chromium.launch();
  const resultados = [];
  for (const p of PERSONAS) {
    const { defaultBrowserType, ...dev } = devices[p.device];
    const ctx = await browser.newContext({ ...dev, locale: "es-GT", timezoneId: "America/Guatemala", colorScheme: p.theme, reducedMotion: p.motion, contrast: p.contrast || "no-preference" });
    const page = await ctx.newPage();
    const errores = [];
    page.on("console", (m) => { if (m.type() === "error") errores.push(m.text()); });
    page.on("pageerror", (e) => errores.push(e.message));
    let respuesta = { status: 200, body: { ok: true, email_sent: true, id: "prueba" } };
    await page.route(ENDPOINT, (route) => route.fulfill({ status: respuesta.status, contentType: "application/json", body: JSON.stringify(respuesta.body) }));
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) => route.abort());
    await page.goto(BASE, { waitUntil: "load" });
    await page.waitForTimeout(2500); // la portada entra con una animación
    const r = { persona: p.id, dispositivo: p.device, ancho: dev.viewport.width };
    r.desbordeHorizontal = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    await page.screenshot({ path: `${OUT}/${p.id}-inicio.png` });
    // Menú móvil
    const toggle = page.locator('[data-js="mobile-toggle"]');
    r.menuMovil = (await toggle.isVisible()) ? "visible" : "oculto";
    if (r.menuMovil === "visible") {
      await toggle.click();
      r.menuAbre = await page.locator('[data-js="mobile-menu"]').isVisible();
      r.ariaExpanded = await toggle.getAttribute("aria-expanded");
      await toggle.click();
    }
    // Objetivos táctiles menores a 24 px (WCAG 2.2, 2.5.8)
    r.objetivosPequenos = await page.evaluate(() => [...document.querySelectorAll("a, button, input, textarea, [role=button]")]
      .filter((el) => { const b = el.getBoundingClientRect(); const s = getComputedStyle(el); return b.width > 0 && b.height > 0 && s.visibility !== "hidden" && el.tabIndex >= 0 && (b.width < 24 || b.height < 24); })
      .map((el) => (el.getAttribute("aria-label") || el.textContent || el.name || el.tagName).trim().slice(0, 40)));
    // Honeypot invisible
    // Honeypot: invisible en pantalla (contenedor de 1 px recortado) y fuera del árbol de accesibilidad
    r.honeypotOculto = await page.evaluate(() => {
      const box = document.getElementById("kc-website-hp").parentElement;
      const b = box.getBoundingClientRect();
      return b.width <= 1 && b.height <= 1 && getComputedStyle(box).overflow === "hidden";
    });
    r.honeypotFueraDeLectores = (await page.locator("#kc-website-hp").locator("xpath=..").getAttribute("aria-hidden")) === "true";
    // Formulario vacío
    const form = page.locator('[data-js="contact-form"]');
    await form.scrollIntoViewIfNeeded();
    await page.waitForTimeout(1500); // la sección aparece con una animación al hacer scroll
    await page.locator('[data-js="form-submit"]').click();
    r.validacionVacia = (await page.locator('[data-js="feedback-text"]').textContent())?.trim();
    r.focoTrasError = await page.evaluate(() => document.activeElement?.name || "");
    r.errorConAria = await page.locator('[name="client_name"]').getAttribute("aria-invalid");
    await page.screenshot({ path: `${OUT}/${p.id}-errores.png` });
    // Envío con 429 simulado
    await page.fill('[name="client_name"]', "Ana López");
    await page.fill('[name="client_email"]', "ana@empresa.com.gt");
    await page.fill('[name="project_message"]', "Necesito una página web para mi negocio en Antigua.");
    const pill = page.locator('[data-js="service-pill"]').first();
    if (await pill.count()) await pill.click();
    respuesta = { status: 429, body: { ok: false, error: "rate_limit" } };
    await page.locator('[data-js="form-submit"]').click();
    await page.waitForTimeout(500);
    r.mensaje429 = (await page.locator('[data-js="feedback-text"]').textContent())?.trim();
    // Envío correcto simulado
    respuesta = { status: 200, body: { ok: true, email_sent: true, id: "prueba" } };
    await page.locator('[data-js="form-submit"]').click();
    await page.waitForTimeout(500);
    r.mensajeExito = (await page.locator('[data-js="feedback-text"]').textContent())?.trim();
    // Texto con HTML: se muestra como texto, sin ejecutarse
    await page.screenshot({ path: `${OUT}/${p.id}-enviado.png` });
    r.erroresConsola = errores.filter((e) => !/fonts\.g|ERR_FAILED|net::/.test(e));
    resultados.push(r);
    await ctx.close();
  }
  await browser.close();
  console.log(JSON.stringify(resultados, null, 2));
})();
