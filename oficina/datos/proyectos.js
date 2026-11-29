/**
 * oficina/datos/proyectos.js
 * Proyectos de Koda Studio y su reparto entre los agentes.
 *
 * Lo mantiene el agente `director-proyectos`: cada proyecto nuevo se añade
 * al principio de la lista. `agente` es un id de oficina/datos/agentes.js.
 *
 * piso:               id de datos/pisos.js donde vive el proyecto
 * departamentos:      solo los que el proyecto necesita (ids de DEPARTAMENTOS)
 * estado del proyecto: 'activo' | 'en-pausa' | 'cerrado'
 * prioridad:           'alta' | 'media' | 'baja'
 * estado de la tarea:  'pendiente' | 'en-curso' | 'hecho'
 */

export const PROYECTOS = [
    {
        id: 'landing-koda',
        nombre: 'Landing Koda Studio',
        cliente: 'Interno',
        piso: 'desarrollo-web',
        estado: 'activo',
        prioridad: 'alta',
        alta: '2026-11-29',
        departamentos: ['desarrollo', 'diseno', 'marketing', 'operaciones', 'legal'],
        resumen: 'Cerrar los pendientes del README para publicar develop en main.',
        tareas: [
            { agente: 'director-proyectos', titulo: 'Coordinar el cierre y fusionar develop → main', estado: 'pendiente' },
            { agente: 'disenador-ui', titulo: 'Logo y favicon en SVG (D-05)', estado: 'pendiente' },
            { agente: 'disenador-ui', titulo: 'Contraste de la sección de contacto', estado: 'pendiente' },
            { agente: 'desarrollador-frontend', titulo: 'Composición fina del header y textura del Hero', estado: 'pendiente' },
            { agente: 'desarrollador-backend', titulo: 'Dominio remitente verificado en Resend', estado: 'pendiente' },
            { agente: 'contenido-seo', titulo: 'Aviso de privacidad', estado: 'pendiente' },
            { agente: 'seguridad', titulo: 'Revisión del aviso de privacidad y datos guardados', estado: 'pendiente' },
            { agente: 'qa-accesibilidad', titulo: 'QA final en 375 / 768 / 1440', estado: 'pendiente' },
            { agente: 'devops-despliegue', titulo: 'Checklist de publicación y plan de reversión', estado: 'pendiente' },
            { agente: 'documentacion', titulo: 'Changelog y backlog del corte', estado: 'pendiente' },
        ],
    },
];
