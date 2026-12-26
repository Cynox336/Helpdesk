# HelpDesk

Panel de gestión de incidencias ambientado en un gremio de aventureros: grifos mensajeros que no llegan,
espadas malditas y dragones sueltos. Por debajo es una herramienta de atención al cliente, inspirada en mi
experiencia gestionando pedidos e incidencias con un CRM.

> 🚧 En desarrollo. Consulta el [plan de la versión 1](PLAN.md).

## Tecnologías

- React 19 + TypeScript + Vite
- Tailwind CSS
- React Router (filtros guardados en la URL)
- TanStack Query (carga de datos, caché, estados de carga y error)
- React Hook Form + Zod (formularios)
- Supabase (base de datos; autenticación pendiente)
- Vitest + Testing Library

## Arrancar el proyecto

1. Crea un proyecto en [Supabase](https://supabase.com).
2. En su SQL Editor, ejecuta `supabase/schema.sql` y después `supabase/seed.sql`.
3. Copia `.env.example` a `.env.local` y rellena la URL y la clave `publishable`.
4. Instala las dependencias y arranca la aplicación:

```bash
npm install
npm run dev
```

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Ejecuta los tests |
| `npm run test:watch` | Tests en modo observación |
| `npm run lint` | Revisa el código con oxlint |
| `npm run build` | Comprueba tipos y genera la versión de producción |

## Estructura

```
src/
  api/         Acceso a datos en Supabase
  components/  Componentes reutilizables
  data/        Datos ficticios para los tests
  lib/         Lógica sin interfaz (filtros, etc.) y cliente de Supabase
  pages/       Una página por ruta
  types/       Tipos de TypeScript
supabase/
  schema.sql   Tablas y permisos
  seed.sql     Incidencias de ejemplo
```
