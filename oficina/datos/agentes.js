/**
 * oficina/datos/agentes.js
 * Plantilla de agentes de IA de Koda Studio.
 *
 * Cada agente existe también como subagente de Claude Code en
 * `.claude/agents/<id>.md`: el `id` de aquí y el `name` de ese archivo
 * tienen que coincidir.
 *
 * `token`: variable de css/base/variables.css con el color del agente.
 * Dónde está cada uno lo decide la escena: trabajando, en el departamento de
 * su proyecto; libre, en la sala de juntas. `claude` no se mueve: es la
 * oficina central, desde donde se coordina todo.
 */

export const ZONAS = [
    { id: 'central', nombre: 'Oficina central' },
    { id: 'direccion', nombre: 'Dirección' },
    { id: 'producto', nombre: 'Producto e ingeniería' },
    { id: 'operaciones', nombre: 'Calidad y operaciones' },
];

export const AGENTES = [
    {
        id: 'claude',
        nombre: 'Claude',
        rol: 'Oficina central · coordinación',
        zona: 'central',
        token: '--color-agente-claude',
        especialidades: ['Recibe los proyectos', 'Lanza a los agentes', 'Revisa entregas', 'Informa del avance'],
    },
    {
        id: 'director-proyectos',
        nombre: 'Dirección',
        rol: 'Dirección de proyectos',
        zona: 'direccion',
        token: '--color-agente-direccion',
        especialidades: ['Desglose de proyectos', 'Reparto de tareas', 'Prioridades', 'Seguimiento'],
    },
    {
        id: 'disenador-ui',
        nombre: 'Diseño',
        rol: 'Diseño UI/UX',
        zona: 'producto',
        token: '--color-agente-diseno',
        especialidades: ['DESIGN.md', 'Tokens', 'Maquetas', 'Contraste'],
    },
    {
        id: 'contenido-seo',
        nombre: 'Contenido',
        rol: 'Contenido y SEO',
        zona: 'producto',
        token: '--color-agente-contenido',
        especialidades: ['Copy', 'Metadatos', 'Open Graph', 'Textos legales'],
    },
    {
        id: 'desarrollador-frontend',
        nombre: 'Frontend',
        rol: 'Desarrollo frontend',
        zona: 'producto',
        token: '--color-agente-frontend',
        especialidades: ['HTML semántico', 'CSS por capas', 'ES modules', 'Interacciones'],
    },
    {
        id: 'desarrollador-backend',
        nombre: 'Backend',
        rol: 'Desarrollo backend',
        zona: 'producto',
        token: '--color-agente-backend',
        especialidades: ['Supabase', 'Edge Functions', 'Base de datos', 'Resend'],
    },
    {
        id: 'qa-accesibilidad',
        nombre: 'QA',
        rol: 'QA y accesibilidad',
        zona: 'operaciones',
        token: '--color-agente-qa',
        especialidades: ['Playwright', 'Responsive', 'Teclado y lectores', 'Contraste AA'],
    },
    {
        id: 'seguridad',
        nombre: 'Seguridad',
        rol: 'Seguridad',
        zona: 'operaciones',
        token: '--color-agente-seguridad',
        especialidades: ['CSP y cabeceras', 'Secretos', 'RLS', 'Validación de entradas'],
    },
    {
        id: 'devops-despliegue',
        nombre: 'DevOps',
        rol: 'DevOps y despliegue',
        zona: 'operaciones',
        token: '--color-agente-devops',
        especialidades: ['Vercel', 'Ramas', 'Dominios', 'Checklist de publicación'],
    },
    {
        id: 'documentacion',
        nombre: 'Docs',
        rol: 'Documentación',
        zona: 'operaciones',
        token: '--color-agente-documentacion',
        especialidades: ['README', 'Changelog', 'Backlog', 'graphify'],
    },
];
