# Estructura de los proyectos de clientes

Convención única para todos los proyectos que hace Koda Studio. Todos los repositorios de cliente se ordenan igual para que cualquier persona (o agente) encuentre lo mismo en el mismo sitio.

## 1. Dónde vive cada proyecto

| Qué | Dónde |
| --- | --- |
| Repositorio del cliente | `KodaStudiogt/<NombreCliente>` (privado), uno por cliente |
| Copia local para consultar | `KodaStudio/proyectos/<nombre-cliente>/` en la máquina de trabajo. **No se sube** al repo KodaStudio (es público): la carpeta está excluida en `.git/info/exclude` y en `.vercelignore` |
| Registro en la oficina | Base de datos de la oficina en vivo (`proyectos/<id>`), con sus `departamentos` |

Los datos del cliente (contratos, legal, precios, planes de negocio) **nunca** van al repo KodaStudio.

## 2. Ramas

| Rama | Uso |
| --- | --- |
| `main` | Lo aprobado: documentación y código revisado. Solo entra por PR aprobado por una persona. |
| `desarrollo/v<N>` | Trabajo de la versión en curso. Los agentes trabajan aquí. |

## 3. Estructura del repositorio

```
<NombreCliente>/
├── README.md            qué es, estado, estructura y enlaces
├── CLAUDE.md            contexto y contratos para Claude y los agentes
├── .gitignore           incluye .env*, graphify-out/ y temporales
├── docs/                documentación por departamento (no se publica)
│   ├── README.md        índice
│   ├── direccion/       plan.md (alcance, arquitectura, tareas)
│   ├── diseno/          ux.md, marca.md
│   ├── marketing/       catálogo, investigación, contenido/ (fichas, SEO, mensajes)
│   ├── finanzas/        cotización, costos, pasarela
│   ├── operaciones/     cronograma, accesos, flujos, traspaso
│   ├── legal/           términos, privacidad, contrato (borradores para abogado)
│   └── desarrollo/      seguridad.md, base-de-datos.md, despliegue.md
├── marca/               archivos fuente de la identidad (SVG, tokens, muestra)
└── (código según el stack)
```

Solo se crean las carpetas de `docs/` de los **departamentos que usa el proyecto** (los mismos que elige `director-proyectos`).

### Código de un sitio web estático (stack habitual de Koda)

```
index.html y una carpeta con index.html por ruta
css/base/ (tokens.css, reset.css, fuentes.css) · css/componentes/ · css/diseno/
js/configuracion/ · js/modelos/ · js/vistas/ · js/controladores/ · js/utilidades/ · js/datos/
recursos/ (fuentes/, marca/, productos/, iconos)
supabase/ (config.toml, migrations/, functions/, tests/)
vercel.json · .vercelignore
```

## 4. Nombres

- Carpetas y archivos en español, en minúsculas y con guiones: `cronograma-y-flujo.md`, `pasarela-y-cotizacion.md`.
- Un documento por tema, con un nombre que diga lo que contiene (no `notas.md` ni `final2.md`).
- Migraciones con marca de tiempo: `AAAAMMDDhhmmss_tema.sql`.

## 5. Reglas comunes

- Colores como tokens en un solo archivo; ningún otro CSS escribe hex.
- CSP sin estilos ni scripts en línea.
- Secretos nunca en el repo: solo en los secretos del proveedor (Supabase, Vercel).
- Cuentas de los servicios a nombre del cliente, con Koda como colaborador.
- Todo lo que dependa de un tercero sin verificar se marca **[VERIFICAR]**; lo que debe aportar el cliente, **[POR DEFINIR: …]**.
