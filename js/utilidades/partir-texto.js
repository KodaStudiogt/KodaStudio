/**
 * js/utilidades/partir-texto.js
 * Parte un texto en palabras o letras para animarlas una por una. Solo usa
 * textContent (Trusted Types). Los lectores de pantalla reciben el texto
 * completo en una copia oculta a la vista.
 */

function crear(clase, texto) {
    const span = document.createElement("span");
    span.className = clase;
    if (texto) span.textContent = texto;
    return span;
}

export function partirTexto(elemento, modo = "palabras") {
    const completo = elemento.textContent.replace(/[ \t\r\n]+/g, " ").trim();
    const piezas = [];

    const recorrer = (nodo) => {
        [...nodo.childNodes].forEach((hijo) => {
            if (hijo.nodeType === Node.ELEMENT_NODE) { recorrer(hijo); return; }
            if (hijo.nodeType !== Node.TEXT_NODE || !hijo.textContent.trim()) return;
            const partes = document.createDocumentFragment();
            hijo.textContent.split(/([ \t\r\n]+)/).forEach((trozo) => {
                if (!trozo) return;
                if (!trozo.trim()) { partes.append(" "); return; }
                const palabra = crear("tx-palabra", modo === "letras" ? "" : trozo);
                if (modo === "letras") {
                    [...trozo].forEach((letra) => {
                        const pieza = crear("tx-letra", letra);
                        palabra.append(pieza);
                        piezas.push(pieza);
                    });
                } else {
                    piezas.push(palabra);
                }
                partes.append(palabra);
            });
            hijo.replaceWith(partes);
        });
    };

    recorrer(elemento);
    const visual = crear("tx-visual");
    visual.setAttribute("aria-hidden", "true");
    visual.append(...elemento.childNodes);
    elemento.append(crear("sr-only", completo), visual);
    piezas.forEach((pieza, i) => pieza.style.setProperty("--i", i));
    return piezas;
}
