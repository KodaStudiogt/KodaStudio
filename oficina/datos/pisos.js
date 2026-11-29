/**
 * oficina/datos/pisos.js
 * El edificio de Koda Studio: un piso por línea de proyecto.
 *
 * Todos los pisos tienen la misma planta (los seis departamentos, la sala de
 * juntas y la oficina central), pero en cada uno solo trabajan los agentes
 * que esa línea necesita: un departamento sin agentes queda apagado.
 *
 * equipo: los agentes fijos del piso y qué hace cada uno ahí (`foco`).
 *         Claude coordina desde la oficina central de todos los pisos.
 *         Si un proyecto del piso asigna una tarea a alguien que no está en
 *         el equipo, ese agente sube al piso como refuerzo (lo calcula
 *         js/pisos.js), así nunca queda una tarea sin quien la haga.
 *
 * Cada proyecto de proyectos.js dice en qué piso vive con `piso`.
 * Orden: de la planta baja hacia arriba.
 */

export const PISOS = [
    {
        id: 'koda-suite',
        numero: 1,
        nombre: 'Koda Suite · ERP + CRM',
        corto: 'ERP + CRM',
        token: '--color-piso-suite',
        resumen: 'El ERP y el CRM de Koda: clientes, ventas, inventario, compras y facturación en una sola suite.',
        equipo: [
            { agente: 'director-proyectos', foco: 'Módulos, prioridades y versiones de la suite' },
            { agente: 'desarrollador-frontend', foco: 'Pantallas del ERP y del CRM' },
            { agente: 'desarrollador-backend', foco: 'Base de datos, API y permisos por rol' },
            { agente: 'qa-accesibilidad', foco: 'Pruebas de ventas, inventario y facturación' },
            { agente: 'seguridad', foco: 'Roles, RLS y datos de clientes' },
            { agente: 'devops-despliegue', foco: 'Entornos y despliegue de la suite' },
            { agente: 'disenador-ui', foco: 'Bocetos de Koda Suite y componentes' },
            { agente: 'analista-finanzas', foco: 'Contabilidad, facturación y reportes' },
            { agente: 'coordinador-operaciones', foco: 'Procesos de inventario, compras y pedidos' },
            { agente: 'documentacion', foco: 'Manual de usuario por módulo' },
            { agente: 'asesor-legal', foco: 'Protección de datos y factura electrónica' },
        ],
    },
    {
        id: 'desarrollo-web',
        numero: 2,
        nombre: 'Desarrollo web',
        corto: 'Web',
        token: '--color-piso-web',
        resumen: 'Sitios y landings a la medida: diseño, código, contenido y publicación.',
        equipo: [
            { agente: 'director-proyectos', foco: 'Alcance, cotización y reparto' },
            { agente: 'desarrollador-frontend', foco: 'Maquetación, interacciones y responsive' },
            { agente: 'desarrollador-backend', foco: 'Formularios, Supabase y correo' },
            { agente: 'qa-accesibilidad', foco: 'QA en 375 / 768 / 1440 y accesibilidad' },
            { agente: 'seguridad', foco: 'CSP, cabeceras y datos guardados' },
            { agente: 'devops-despliegue', foco: 'Vercel, dominios y publicación' },
            { agente: 'disenador-ui', foco: 'Maquetas y tokens del sitio' },
            { agente: 'disenador-marca', foco: 'Identidad del cliente' },
            { agente: 'contenido-seo', foco: 'Textos, metadatos y SEO' },
            { agente: 'analista-finanzas', foco: 'Cotización por horas' },
            { agente: 'documentacion', foco: 'README, changelog y traspaso' },
            { agente: 'asesor-legal', foco: 'Aviso de privacidad y contrato' },
        ],
    },
    {
        id: 'kodastore',
        numero: 3,
        nombre: 'KodaStore',
        corto: 'KodaStore',
        token: '--color-piso-kodastore',
        resumen: 'KodaStore, la línea de venta en línea sobre Shopify: catálogo, tienda, campañas, pedidos y envíos.',
        equipo: [
            { agente: 'director-proyectos', foco: 'Catálogo, campañas y metas de venta' },
            { agente: 'desarrollador-frontend', foco: 'Tema de la tienda (Liquid)' },
            { agente: 'disenador-ui', foco: 'Ficha de producto y checkout' },
            { agente: 'disenador-marca', foco: 'Fotos, banners y piezas de campaña' },
            { agente: 'estratega-marketing', foco: 'Campañas, anuncios y correo' },
            { agente: 'contenido-seo', foco: 'Fichas de producto y SEO de la tienda' },
            { agente: 'analista-finanzas', foco: 'Precios, márgenes y conciliación de pagos' },
            { agente: 'coordinador-operaciones', foco: 'Inventario, pedidos y envíos' },
            { agente: 'asesor-legal', foco: 'Términos, devoluciones y privacidad' },
        ],
    },
    {
        id: 'robotica',
        numero: 4,
        nombre: 'Robótica',
        corto: 'Robótica',
        token: '--color-piso-robotica',
        resumen: 'Prototipos de robótica: mecánica, electrónica, firmware y su panel de control.',
        equipo: [
            { agente: 'director-proyectos', foco: 'Prototipos, hitos y pruebas' },
            { agente: 'ingeniero-robotica', foco: 'Mecánica, electrónica y firmware' },
            { agente: 'desarrollador-backend', foco: 'Telemetría y API de control' },
            { agente: 'desarrollador-frontend', foco: 'Panel de control web' },
            { agente: 'qa-accesibilidad', foco: 'Pruebas de banco y de campo' },
            { agente: 'seguridad', foco: 'Seguridad física y de la conexión' },
            { agente: 'analista-finanzas', foco: 'Costo de componentes (BOM)' },
            { agente: 'coordinador-operaciones', foco: 'Proveedores y piezas' },
            { agente: 'documentacion', foco: 'Manuales y diagramas' },
        ],
    },
];

/** Piso de un proyecto que no dice el suyo. */
export const PISO_POR_DEFECTO = 'desarrollo-web';
