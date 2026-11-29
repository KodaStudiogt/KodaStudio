/**
 * oficina/datos/agentes.js
 * Departamentos y agentes de IA de Koda Studio.
 *
 * Cada agente (salvo `claude`) existe también como subagente de Claude Code
 * en `.claude/agents/<id>.md`: el `id` de aquí y el `name` de ese archivo
 * tienen que coincidir.
 *
 * Dónde está cada uno lo decide la escena: trabajando, en su departamento;
 * libre, en la sala de juntas. `claude` y `director-proyectos` son la
 * dirección y trabajan en la oficina central.
 *
 * El edificio tiene un piso por línea de proyecto (datos/pisos.js). Todos los
 * pisos tienen estos seis departamentos, pero cada piso solo sienta a los
 * agentes que su línea necesita.
 */

export const DEPARTAMENTOS = [
    { id: 'desarrollo', nombre: 'Desarrollo', token: '--color-depto-desarrollo' },
    { id: 'diseno', nombre: 'Diseño', token: '--color-depto-diseno' },
    { id: 'marketing', nombre: 'Marketing', token: '--color-depto-marketing' },
    { id: 'finanzas', nombre: 'Finanzas', token: '--color-depto-finanzas' },
    { id: 'operaciones', nombre: 'Operaciones', token: '--color-depto-operaciones' },
    { id: 'legal', nombre: 'Legal', token: '--color-depto-legal' },
];

export const AGENTES = [
    // Dirección · oficina central
    {
        id: 'claude',
        nombre: 'Claude',
        rol: 'Oficina central · coordinación',
        departamento: 'direccion',
        token: '--color-agente-claude',
        especialidades: ['Recibe los proyectos', 'Lanza a los agentes', 'Revisa entregas', 'Informa del avance'],
    },
    {
        id: 'director-proyectos',
        nombre: 'Dirección',
        rol: 'Dirección de proyectos',
        departamento: 'direccion',
        token: '--color-agente-direccion',
        especialidades: ['Elige departamentos', 'Desglose de proyectos', 'Reparto de tareas', 'Seguimiento'],
    },

    // Desarrollo
    {
        id: 'desarrollador-frontend',
        nombre: 'Frontend',
        rol: 'Desarrollo frontend',
        departamento: 'desarrollo',
        token: '--color-agente-frontend',
        especialidades: ['HTML semántico', 'CSS por capas', 'ES modules', 'Interacciones'],
    },
    {
        id: 'desarrollador-backend',
        nombre: 'Codex',
        rol: 'Desarrollo backend (Codex)',
        departamento: 'desarrollo',
        token: '--color-agente-backend',
        especialidades: ['Codex CLI', 'Supabase', 'Edge Functions', 'Base de datos'],
    },
    {
        id: 'qa-accesibilidad',
        nombre: 'QA',
        rol: 'QA y accesibilidad',
        departamento: 'desarrollo',
        token: '--color-agente-qa',
        especialidades: ['Playwright', 'Responsive', 'Teclado y lectores', 'Contraste AA'],
    },
    {
        id: 'seguridad',
        nombre: 'Seguridad',
        rol: 'Seguridad',
        departamento: 'desarrollo',
        token: '--color-agente-seguridad',
        especialidades: ['CSP y cabeceras', 'Secretos', 'RLS', 'Validación de entradas'],
    },
    {
        id: 'devops-despliegue',
        nombre: 'DevOps',
        rol: 'DevOps y despliegue',
        departamento: 'desarrollo',
        token: '--color-agente-devops',
        especialidades: ['Vercel', 'Ramas', 'Dominios', 'Checklist de publicación'],
    },
    {
        id: 'ingeniero-robotica',
        nombre: 'Robótica',
        rol: 'Ingeniería robótica',
        departamento: 'desarrollo',
        token: '--color-agente-robotica',
        especialidades: ['Mecánica', 'Electrónica', 'Firmware', 'Sensores y motores'],
    },

    // Diseño
    {
        id: 'disenador-ui',
        nombre: 'UI/UX',
        rol: 'Diseño UI/UX',
        departamento: 'diseno',
        token: '--color-agente-diseno',
        especialidades: ['DESIGN.md', 'Tokens', 'Maquetas', 'Contraste'],
    },
    {
        id: 'disenador-marca',
        nombre: 'Marca',
        rol: 'Diseño de marca',
        departamento: 'diseno',
        token: '--color-agente-marca',
        especialidades: ['Identidad visual', 'Logotipos', 'Piezas gráficas', 'Guías de marca'],
    },

    // Marketing
    {
        id: 'estratega-marketing',
        nombre: 'Estrategia',
        rol: 'Estrategia de marketing',
        departamento: 'marketing',
        token: '--color-agente-marketing',
        especialidades: ['Campañas', 'Redes sociales', 'Correo', 'Métricas'],
    },
    {
        id: 'contenido-seo',
        nombre: 'Contenido',
        rol: 'Contenido y SEO',
        departamento: 'marketing',
        token: '--color-agente-contenido',
        especialidades: ['Copy', 'Metadatos', 'Open Graph', 'SEO'],
    },

    // Finanzas
    {
        id: 'analista-finanzas',
        nombre: 'Finanzas',
        rol: 'Análisis financiero',
        departamento: 'finanzas',
        token: '--color-agente-finanzas',
        especialidades: ['Cotizaciones', 'Presupuestos', 'Costos de servicios', 'Flujo de caja'],
    },

    // Operaciones
    {
        id: 'coordinador-operaciones',
        nombre: 'Operaciones',
        rol: 'Coordinación de operaciones',
        departamento: 'operaciones',
        token: '--color-agente-operaciones',
        especialidades: ['Cronogramas', 'Procesos', 'Proveedores', 'Entregas'],
    },
    {
        id: 'documentacion',
        nombre: 'Docs',
        rol: 'Documentación',
        departamento: 'operaciones',
        token: '--color-agente-documentacion',
        especialidades: ['README', 'Changelog', 'Backlog', 'graphify'],
    },

    // Legal
    {
        id: 'asesor-legal',
        nombre: 'Legal',
        rol: 'Asesoría legal',
        departamento: 'legal',
        token: '--color-agente-legal',
        especialidades: ['Contratos', 'NDA', 'Privacidad', 'Propiedad intelectual'],
    },
];
