/**
 * oficina/js/camara.js
 * Control orbital mínimo (arrastrar para girar, rueda o pellizco para acercar).
 * Propio en lugar de OrbitControls: los addons de Three.js importan 'three'
 * por nombre y eso exige un import map en línea, que la CSP no permite.
 */

import { Vector3 } from '../vendor/three/three.module.min.js';

export function crearCamaraOrbital(camara, elemento, { alHacerClic } = {}) {
    const objetivo = new Vector3(0, 0.6, 0.6);
    const objetivoDeseado = objetivo.clone();
    let radioGeneral = 24;
    const estado = { theta: 0.25, phi: 0.92, radio: radioGeneral };
    const deseado = { ...estado };
    const LIMITES = { phiMin: 0.35, phiMax: 1.3, radioMin: 8, radioMax: 42 };

    const punteros = new Map();
    let inicio = null;
    let distanciaPellizco = 0;

    const limitar = () => {
        deseado.phi = Math.min(LIMITES.phiMax, Math.max(LIMITES.phiMin, deseado.phi));
        deseado.radio = Math.min(LIMITES.radioMax, Math.max(LIMITES.radioMin, deseado.radio));
    };

    elemento.addEventListener('pointerdown', (evento) => {
        elemento.setPointerCapture(evento.pointerId);
        punteros.set(evento.pointerId, { x: evento.clientX, y: evento.clientY });
        if (punteros.size === 1) inicio = { x: evento.clientX, y: evento.clientY };
        if (punteros.size === 2) {
            const [a, b] = [...punteros.values()];
            distanciaPellizco = Math.hypot(a.x - b.x, a.y - b.y);
            inicio = null;
        }
    });

    elemento.addEventListener('pointermove', (evento) => {
        const previo = punteros.get(evento.pointerId);
        if (!previo) return;
        const actual = { x: evento.clientX, y: evento.clientY };
        punteros.set(evento.pointerId, actual);

        if (punteros.size === 1) {
            deseado.theta -= (actual.x - previo.x) * 0.006;
            deseado.phi -= (actual.y - previo.y) * 0.005;
            if (inicio && Math.hypot(actual.x - inicio.x, actual.y - inicio.y) > 6) {
                elemento.classList.add('is-arrastrando');
            }
        } else if (punteros.size === 2) {
            const [a, b] = [...punteros.values()];
            const distancia = Math.hypot(a.x - b.x, a.y - b.y);
            if (distanciaPellizco) deseado.radio *= distanciaPellizco / distancia;
            distanciaPellizco = distancia;
        }
        limitar();
    });

    const soltar = (evento) => {
        const actual = { x: evento.clientX, y: evento.clientY };
        const fueClic = inicio && punteros.size === 1
            && Math.hypot(actual.x - inicio.x, actual.y - inicio.y) <= 6;
        punteros.delete(evento.pointerId);
        if (punteros.size === 0) {
            elemento.classList.remove('is-arrastrando');
            if (fueClic && alHacerClic) alHacerClic(evento);
            inicio = null;
        }
        distanciaPellizco = 0;
    };
    elemento.addEventListener('pointerup', soltar);
    elemento.addEventListener('pointercancel', (evento) => {
        punteros.delete(evento.pointerId);
        inicio = null;
        elemento.classList.remove('is-arrastrando');
    });

    elemento.addEventListener('wheel', (evento) => {
        evento.preventDefault();
        deseado.radio *= 1 + Math.sign(evento.deltaY) * 0.08;
        limitar();
    }, { passive: false });

    return {
        /** Acerca la cámara a un punto de la oficina. */
        enfocar(punto, radio = 12) {
            objetivoDeseado.set(punto.x, 0.6, punto.z);
            deseado.radio = radio;
            limitar();
        },
        /** Vuelve a la vista general. */
        general() {
            objetivoDeseado.set(0, 0.6, 0.6);
            deseado.radio = radioGeneral;
        },
        /** Aleja la vista general en pantallas estrechas para que quepa la sala. */
        ajustarAspecto(aspecto) {
            const enVistaGeneral = Math.abs(deseado.radio - radioGeneral) < 0.01;
            radioGeneral = Math.min(38, 24 * Math.max(1, 1.45 / aspecto) ** 0.5);
            if (enVistaGeneral) deseado.radio = radioGeneral;
        },
        actualizar(suavizado = 0.12) {
            estado.theta += (deseado.theta - estado.theta) * suavizado;
            estado.phi += (deseado.phi - estado.phi) * suavizado;
            estado.radio += (deseado.radio - estado.radio) * suavizado;
            objetivo.lerp(objetivoDeseado, suavizado);

            const senoPhi = Math.sin(estado.phi);
            camara.position.set(
                objetivo.x + estado.radio * senoPhi * Math.sin(estado.theta),
                objetivo.y + estado.radio * Math.cos(estado.phi),
                objetivo.z + estado.radio * senoPhi * Math.cos(estado.theta),
            );
            camara.lookAt(objetivo);
        },
    };
}
