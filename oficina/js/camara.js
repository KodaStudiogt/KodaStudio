/**
 * oficina/js/camara.js
 * Control orbital mínimo (arrastrar para girar, rueda o pellizco para acercar).
 * Propio en lugar de OrbitControls: los addons de Three.js importan 'three'
 * por nombre y eso exige un import map en línea, que la CSP no permite.
 */

import { Vector3 } from '../vendor/three/three.module.min.js';

export function crearCamaraOrbital(camara, elemento, { alHacerClic } = {}) {
    const objetivo = new Vector3(0, 0.6, 8);
    const objetivoDeseado = objetivo.clone();
    let radioGeneral = 70;
    const estado = { theta: 0.16, phi: 0.66, radio: radioGeneral };
    const deseado = { ...estado };
    const LIMITES = { phiMin: 0.35, phiMax: 1.3, radioMin: 8, radioMax: 110 };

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

    let modo = 'edificio';
    let alturaPiso = 0;
    let altoEdificio = 0;

    return {
        /** Acerca la cámara a un punto (con su altura, si la trae). */
        enfocar(punto, radio = 12) {
            objetivoDeseado.set(punto.x, (punto.y ?? 0) + 0.6, punto.z);
            deseado.radio = radio;
            modo = 'foco';
            limitar();
        },
        /** Vista general de un piso, a la altura de su suelo. */
        general(y = alturaPiso) {
            alturaPiso = y;
            objetivoDeseado.set(0, y + 0.6, 8);
            deseado.radio = radioGeneral;
            if (deseado.phi > 0.95) deseado.phi = 0.7;
            modo = 'general';
            limitar();
        },
        /** El edificio entero desde la calle. */
        edificio(alto = altoEdificio) {
            altoEdificio = alto;
            objetivoDeseado.set(0, alto * 0.45, 0);
            deseado.radio = radioGeneral * 1.3;
            deseado.phi = 1.12;
            modo = 'edificio';
            limitar();
        },
        /** Aleja la vista general en pantallas estrechas para que quepa todo. */
        ajustarAspecto(aspecto) {
            radioGeneral = Math.min(105, 70 * Math.max(1, 1.45 / aspecto) ** 0.5);
            if (modo === 'general') deseado.radio = radioGeneral;
            if (modo === 'edificio') deseado.radio = radioGeneral * 1.3;
        },
        /** Pone la cámara en su destino sin animar (al cargar). */
        saltar() {
            Object.assign(estado, deseado);
            objetivo.copy(objetivoDeseado);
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
