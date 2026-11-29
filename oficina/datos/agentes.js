/**
 * oficina/datos/agentes.js
 * Plantilla de agentes de IA de Koda Studio.
 *
 * Cada agente existe también como subagente de Claude Code en
 * `.claude/agents/<id>.md`: el `id` de aquí y el `name` de ese archivo
 * tienen que coincidir.
 *
 * `token`: variable de css/base/variables.css con el color del agente.
 * `puesto`: coordenadas del escritorio en la oficina (x, z) y hacia dónde
 * mira el agente (grados sobre el eje vertical; 0 = hacia la cámara).
 */

export const ZONAS = [
    { id: 'direccion', nombre: 'Dirección' },
    { id: 'producto', nombre: 'Producto e ingeniería' },
    { id: 'operaciones', nombre: 'Calidad y operaciones' },
];

export const AGENTES = [
    {
        id: 'director-proyectos',
        nombre: 'Dirección',
        rol: 'Dirección de proyectos',
        zona: 'direccion',
        token: '--color-agente-direccion',
        especialidades: ['Desglose de proyectos', 'Reparto de tareas', 'Prioridades', 'Seguimiento'],
        puesto: { x: 0, z: -4.6, giro: 0 },
    },
    {
        id: 'disenador-ui',
        nombre: 'Diseño',
        rol: 'Diseño UI/UX',
        zona: 'producto',
        token: '--color-agente-diseno',
        especialidades: ['DESIGN.md', 'Tokens', 'Maquetas', 'Contraste'],
        puesto: { x: -6, z: -0.8, giro: 0 },
    },
    {
        id: 'contenido-seo',
        nombre: 'Contenido',
        rol: 'Contenido y SEO',
        zona: 'producto',
        token: '--color-agente-contenido',
        especialidades: ['Copy', 'Metadatos', 'Open Graph', 'Textos legales'],
        puesto: { x: -2, z: -0.8, giro: 0 },
    },
    {
        id: 'desarrollador-frontend',
        nombre: 'Frontend',
        rol: 'Desarrollo frontend',
        zona: 'producto',
        token: '--color-agente-frontend',
        especialidades: ['HTML semántico', 'CSS por capas', 'ES modules', 'Interacciones'],
        puesto: { x: 2, z: -0.8, giro: 0 },
    },
    {
        id: 'desarrollador-backend',
        nombre: 'Backend',
        rol: 'Desarrollo backend',
        zona: 'producto',
        token: '--color-agente-backend',
        especialidades: ['Supabase', 'Edge Functions', 'Base de datos', 'Resend'],
        puesto: { x: 6, z: -0.8, giro: 0 },
    },
    {
        id: 'qa-accesibilidad',
        nombre: 'QA',
        rol: 'QA y accesibilidad',
        zona: 'operaciones',
        token: '--color-agente-qa',
        especialidades: ['Playwright', 'Responsive', 'Teclado y lectores', 'Contraste AA'],
        puesto: { x: -6, z: 3.4, giro: 0 },
    },
    {
        id: 'seguridad',
        nombre: 'Seguridad',
        rol: 'Seguridad',
        zona: 'operaciones',
        token: '--color-agente-seguridad',
        especialidades: ['CSP y cabeceras', 'Secretos', 'RLS', 'Validación de entradas'],
        puesto: { x: -2, z: 3.4, giro: 0 },
    },
    {
        id: 'devops-despliegue',
        nombre: 'DevOps',
        rol: 'DevOps y despliegue',
        zona: 'operaciones',
        token: '--color-agente-devops',
        especialidades: ['Vercel', 'Ramas', 'Dominios', 'Checklist de publicación'],
        puesto: { x: 2, z: 3.4, giro: 0 },
    },
    {
        id: 'documentacion',
        nombre: 'Docs',
        rol: 'Documentación',
        zona: 'operaciones',
        token: '--color-agente-documentacion',
        especialidades: ['README', 'Changelog', 'Backlog', 'graphify'],
        puesto: { x: 6, z: 3.4, giro: 0 },
    },
];
