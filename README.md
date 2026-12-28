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
- Supabase (base de datos, autenticación y permisos por rol)
- Vitest + Testing Library

## Arrancar el proyecto

1. Crea un proyecto en [Supabase](https://supabase.com).
2. En su SQL Editor, ejecuta por orden `supabase/schema.sql`, `supabase/seed.sql` y `supabase/auth.sql`.
3. En Authentication, desactiva el registro público y crea los usuarios `agente@helpdesk.demo` y
   `supervisor@helpdesk.demo` con la misma contraseña, exclusiva para la demo.
4. Ejecuta `supabase/demo.sql` para asignarles nombre y rol, y después `supabase/gestion.sql`. Si más adelante
   repites `seed.sql` o `auth.sql`, ejecuta otra vez `gestion.sql`.
5. Copia `.env.example` a `.env.local` y rellena la URL, la clave `publishable` y la contraseña de la demo.
   Esa contraseña es pública, porque acaba en el código del navegador.
6. Instala las dependencias y arranca la aplicación:

```bash
npm install
npm run dev
```

## Permisos por rol

| Acción | Agente | Supervisor |
|---|---|---|
| Ver, crear y comentar incidencias | Sí | Sí |
| Editar, cambiar estado y prioridad | Solo las que tiene asignadas | Todas |
| Asignar a otra persona | No | Sí |

Las reglas se aplican en la base de datos con RLS, y el historial lo escribe un trigger.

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
  auth/        Sesión y rutas protegidas
  components/  Componentes reutilizables
  data/        Datos ficticios para los tests
  notices/     Avisos de éxito y error
  lib/         Lógica sin interfaz (filtros, etc.) y cliente de Supabase
  pages/       Una página por ruta
  types/       Tipos de TypeScript
supabase/
  schema.sql   Tablas
  seed.sql     Incidencias de ejemplo
  auth.sql     Perfiles, roles y permisos
  demo.sql     Cuentas de demostración
  gestion.sql  Permisos de escritura, comentarios e historial
```
