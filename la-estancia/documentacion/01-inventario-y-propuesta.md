# La Estancia · Inventario de recursos y propuesta visual

Fuente única: <https://www.restauranteestancia.com/> (leída el 2026-12-09) y los PDF de menú que la propia web publica.
Regla del proyecto: **nada inventado**. Todo texto, precio, dirección u horario sale de la fuente; lo que no existe se marca como pendiente.

## 1. Qué se reutiliza (y de dónde sale)

| Recurso | Estado | Origen | En el repo |
| --- | --- | --- | --- |
| Logotipo oficial (círculo verde, "La Estancia · Steak House · Desde 1974") | ✅ sin modificar | `favicon-estancia.png` (Squarespace) | `recursos/imagenes/marca/logo-la-estancia.webp` |
| Colores corporativos | ✅ | logo + CSS de la web | ver §3 |
| Tipografías de la web actual | ✅ | CSS: `Newsreader`, `Instrument Serif` | ver §3 |
| Fotos de parrilla / llama / brasas | ✅ 3 | Inicio, Menú, Promociones | `recursos/imagenes/fotos/` |
| Fotos de salón, montaje y buffet | ✅ 3 | Inicio, Buffet | `recursos/imagenes/fotos/` |
| Galería de eventos | ✅ 33 en la web (12 descargadas, 1500 px) | Eventos | `recursos/imagenes/eventos/` |
| Piezas de promoción | ✅ 2 | Promociones | `recursos/imagenes/promociones/` |
| Menú completo con precios | ✅ transcrito de 4 PDF | iframes `inzomnio.online` | `documentacion/menu-oficial/` |
| 19 sucursales (dirección, teléfono, lat/lng, horarios de salón, desayuno y delivery) | ✅ | datos embebidos en `/ubicaciones` | `documentacion/ubicaciones-oficiales.js` |
| Historia de la marca | ⚠️ solo dos datos oficiales | Inicio + logo | ver §2 |
| Videos | ❌ **no existen** en la web | — | — |

### Menú (cifras de la transcripción)
- **Desayunos:** 75 productos · 9 categorías (bebidas calientes, bebidas naturales, desayunos con steak, clásicos La Estancia, omelettes, especialidades gourmet, creaciones dulces, 2X1, extras).
- **Almuerzos y cenas:** 92 productos · bebidas, cócteles, vinos, entradas, ensaladas, cortes de carne, parrilladas, bowl para compartir, pescados y mariscos, costillas BBQ, hamburguesas y sándwiches, pastas, guarniciones y promociones con tarjetas.
- **Postres y bebidas** y **Convecombos:** extraídos del texto de su PDF.
- Nota en cada bloque de la web: *"Precios no aplican para delivery"*.

### Promociones vigentes
1. **Pastas:** 2x1 en Penne Rigate / Spaguetti con salsa (Pomodoro y Alfredo Q129.00, Alfredo con pollo Q135.00); Alfredo con crema y camarones Q159.00.
2. **Promociones con tarjetas (BAC · MiMundo y Club Bi):** platos individuales Q89.95 y Q84.95; 2x1 en Pescado al ajillo (Q139.95) y Choripán clásico (Q99.95). Condición textual: *"1 promoción válida por tarjeta. Aplican restricciones."*
3. **Tabla Gourmet** Q149.00 · **Tabla + vino** Q225.00.
4. **Desayuno buffet** (hasta las 11:00; sedes y días según `/pgina-nueva`) y sección **2X1** de desayunos con tarjetas Promerica y Club Bi (el menú no detalla condiciones).

## 2. Contenido que falta (no se inventa)

- **Historia de la marca:** la web no tiene página de historia. Solo hay dos datos oficiales: *"Más de 50 años… la cadena de steak house líder en Guatemala… auténtica parrillada uruguaya"* y *"Desde 1974"* en el logotipo. La sección "Nuestra casa" del boceto usa **solo esas dos frases**; si el cliente tiene un texto de historia, se sustituye.
- **Videos:** no hay. La portada va con fotografía a pantalla completa y movimiento sutil (zoom lento). Si el cliente entrega video, ocupa ese lugar.
- **Galería:** la web solo tiene fotos de eventos/salón; no hay fotos de cada platillo. El boceto no promete galería de platos.
- **Precios de convecombos y buffet:** buffet no trae precio publicado.
- **Fotos con marca de agua / texto incrustado:** las piezas de promoción se usan como imagen completa, no recortadas.

## 3. Sistema visual propuesto

**Concepto:** *Casa de brasas.* Una steak house de 50 años no necesita ruido: necesita aire, fuego y una tipografía que se sienta impresa. Fotografía grande, texto corto, una sola banda de color por pantalla.

### Color (corporativo, sin degradados)
| Token | Hex | Uso |
| --- | --- | --- |
| `--verde` | `#17563e` | color del logo; bandas y acentos |
| `--verde-profundo` | `#073c2d` | fondos oscuros, pie |
| `--vino` | `#942c45` | rombo del logo; solo para etiquetas, precios y llamadas a la acción |
| `--hueso` | `#f2f3ef` | fondo general (web actual) |
| `--tinta` | `#171917` | texto |
| `--verde-suave` | `#e8f1ed` | filas alternas del menú |

### Tipografía
- Títulos: **Instrument Serif** (ya en la web), tamaños grandes, sin negrita.
- Texto y menú: **Newsreader** (ya en la web), 17–19 px.
- Etiquetas/números: versalitas con tracking, nunca monoespaciada de "tech".
- El logotipo se usa tal cual, nunca recoloreado ni con efectos.

### Reglas para que no parezca plantilla ni IA
- Máximo **una idea por pantalla**; textos cortos.
- Sin tarjetas con sombra, sin degradados, sin iconos decorativos, sin emojis. Radios 0–4 px, filetes finos de 1 px.
- El menú es **tipográfico** (lista con puntos guía y precio alineado a la derecha), no una grilla de tarjetas.
- Fotografías a sangre; las fotos oficiales no se recortan en círculos ni se filtran.
- Animación: aparición con desvanecido + 12 px de desplazamiento, zoom lento (1.00 → 1.06 en 20 s) en la portada, subrayado que crece en los enlaces. `prefers-reduced-motion` lo apaga todo.

## 4. Pantallas a bocetar

1. **Portada** — foto de brasas a sangre, logotipo, una frase, un solo botón ("Ver el menú").
2. **Navegación** — barra mínima (Menú · Buffet · Promociones · Eventos · Ubicaciones · Contacto) y menú móvil a pantalla completa.
3. **Menú** — índice por momento del día (Desayunos · Almuerzos y cenas · Postres y bebidas · Convecombos) y página de categoría tipográfica con precios.
4. **Promociones** — lista editorial: una promoción por fila con su pieza oficial y sus condiciones literales.
5. **Ubicaciones** — buscador por nombre/zona + lista de 19 sedes con horarios y mapa; ficha de sede.
6. **Eventos y galería** — fotos del salón en mosaico asimétrico, sin marcos, y botón "Cotizar evento".

## 5. Equipo (departamento: Desarrollo web · piso 2 de la Oficina Koda)

| Agente | Responsabilidad en este proyecto |
| --- | --- |
| Dirección | alcance y aprobación de bocetos |
| Contenido | transcripción de menú y datos (hecho) |
| Marca | sistema visual y uso correcto del logotipo |
| UI/UX | bocetos y tokens |
| Frontend | maquetación HTML/CSS/ES modules (tras aprobar) |
| QA | 375 / 768 / 1440 px y accesibilidad AA |
| Seguridad | CSP y cabeceras |
| DevOps | publicación |
| Docs | README y changelog |
| Legal | uso de marca y fotos del cliente; aviso de privacidad |
