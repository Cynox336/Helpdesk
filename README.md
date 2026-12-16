# HelpDesk

Panel de gestión de incidencias para equipos de atención al cliente, inspirado en mi experiencia
gestionando pedidos e incidencias con un CRM.

> 🚧 En desarrollo. Consulta el [plan de la versión 1](PLAN.md).

## Tecnologías

- React 19 + TypeScript + Vite
- Tailwind CSS
- React Router (filtros guardados en la URL)
- TanStack Query (carga de datos, caché, estados de carga y error)
- React Hook Form + Zod (formularios)
- Supabase (base de datos y autenticación), pendiente
- Vitest + Testing Library

## Arrancar el proyecto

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
  api/         Acceso a datos (hoy datos ficticios, después Supabase)
  components/  Componentes reutilizables
  data/        Datos ficticios
  lib/         Lógica sin interfaz (filtros, etc.), fácil de testear
  pages/       Una página por ruta
  types/       Tipos de TypeScript
```
