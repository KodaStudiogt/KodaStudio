# Auditoría de calidad — 2026-11-29

> Informe de T-40 (accesibilidad), T-42 (rendimiento) y revisión de contraste de T-23/T-24.
> Entrada de bitácora: [CH-013](./changelog.md).

## Cómo se midió

- Sitio servido en local (`python3 -m http.server`), sin las cabeceras de `vercel.json`.
- **Lighthouse 12.2.1** sobre Chromium headless, perfiles móvil y escritorio.
- **axe-core 4.10.2** con reglas WCAG 2.0/2.1/2.2 A y AA, en cuatro estados: escritorio (1440px),
  móvil (375px), menú móvil abierto y formulario enviado vacío (errores visibles).
  Antes de medir se forzó la visibilidad de los bloques `.reveal`; Lighthouse los evalúa ocultos y
  por eso no detectó el fallo de contraste.
- **Recorrido con teclado**: Tab por todos los elementos enfocables (58 en escritorio, 57 en móvil),
  midiendo el contraste del anillo de foco contra el fondo real sobre el que se dibuja.

## Resultados

| Métrica | Móvil | Escritorio |
| --- | --- | --- |
| Lighthouse · Rendimiento | 91 | 99 |
| Lighthouse · Accesibilidad | 100 | 100 |
| Lighthouse · Buenas prácticas | 100 | 100 |
| Lighthouse · SEO | 100 | 100 |
| axe · infracciones antes | 10 (contraste) | 10 (contraste) |
| axe · infracciones después | 0 | 0 |
| Anillos de foco < 3:1 antes | 15 | 15 |
| Anillos de foco < 3:1 después | 0 | 0 |

## Hallazgos corregidos

1. **Contraste de etiquetas pequeñas (WCAG 1.4.3).** `--color-bronze-dark` (`#9C7A65`) daba 3,31–3,81:1
   en `.eyebrow` de bandas claras, `.badge` de las tarjetas de propósito y etiquetas de proyectos
   (mínimo 4,5:1). Nuevo token `--color-bronze-deep` (`#7F604D`, ≥ 4,84:1 en linen, linen-dark y
   linen-light) expuesto como rol `--accent-on-light`. Los acentos en cursiva de los títulos se
   mantienen en `--color-bronze-dark`: son texto grande y cumplen 3:1.
2. **Contraste del anillo de foco (WCAG 1.4.11).** El `outline` en `--color-bronze` daba 2,57–2,96:1
   sobre fondos claros. Ahora `--focus-ring` (bronce profundo) en superficies claras y
   `--focus-ring-on-dark` (bronce) en header, bandas oscuras y pie, con excepción para la tarjeta
   clara del formulario dentro de la banda plum.

## Observaciones sin cambio

- **Compresión y caché** (Lighthouse): marcadas solo porque el servidor local no comprime ni envía
  `Cache-Control`. Verificar en el despliegue real de Vercel.
- **Isotipo del header**: el `.webp` de 256px se muestra a 34px (≈ 21 KiB evitables). Se resolverá
  con el isotipo SVG (T-12 / D-05).
- **Tarea larga de ~260 ms en móvil** atribuida a `navegacion.vista.js`: es el primer cálculo de
  estilos y layout de la página, forzado al leer `window.scrollY` al iniciar. Moverlo no reduce el
  trabajo total; si se quiere bajar, hay que aligerar el CSS de la primera pantalla.
- **Open Graph** (T-43): no hay etiquetas `og:*`. Requieren URL e imagen absolutas, que dependen
  del dominio (D-03).

## Pendiente

- Prueba con lector de pantalla (VoiceOver / NVDA) y en Safari iOS, Firefox y Android (T-41).
- Medir Lighthouse sobre el sitio publicado.
