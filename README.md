# HelpDesk

Panel de gestión de incidencias ambientado en un gremio de aventureros: grifos mensajeros que no llegan,
espadas malditas y dragones sueltos. Por debajo es una herramienta de atención al cliente, inspirada en mi
experiencia gestionando pedidos e incidencias con un CRM.

[![CI](https://github.com/Cynox336/Helpdesk/actions/workflows/ci.yml/badge.svg)](https://github.com/Cynox336/Helpdesk/actions/workflows/ci.yml)

**[Probar la demo](https://helpdesk-three-cyan.vercel.app)**: entra con un clic como agente o como supervisor. Los datos se reinician cada noche.

![Tablón de incidencias con filtros y orden](docs/lista.png)

| Detalle con gestión, comentarios e historial | Móvil |
|---|---|
| ![Detalle de una incidencia](docs/detalle.png) | ![Lista en móvil](docs/movil.png) |

## Qué hace

- Lista con búsqueda, filtros, orden y paginación guardados en la URL.
- Crear, editar y comentar incidencias, con historial de cambios.
- Dos roles, agente y supervisor, con permisos distintos.
- Acceso con un clic mediante cuentas de demostración.
- Diseño adaptado a móvil y navegación con teclado.

## Tecnologías

- React 19 + TypeScript + Vite
- Tailwind CSS
- React Router (filtros guardados en la URL)
- TanStack Query (carga de datos, caché, estados de carga y error)
- React Hook Form + Zod (formularios)
- Supabase (base de datos, autenticación y permisos por rol)
- Vitest + Testing Library (componentes y lógica)
- Playwright + axe (recorridos completos y accesibilidad)
- GitHub Actions y Vercel

## Decisiones técnicas

- **Permisos en la base de datos.** La interfaz oculta lo que cada rol no puede hacer, pero quien decide es
  Postgres con RLS y permisos por columna. Manipular la app no da más acceso.
- **Historial escrito por un trigger.** Ningún cliente puede insertar, editar ni borrar entradas.
- **Filtros en la URL.** Se pueden compartir y sobreviven a una recarga, sin estado global.
- **Filtrado en el navegador.** Con unas decenas de incidencias es inmediato. Con miles, lo pasaría al servidor.
- **Tests sin tocar datos reales.** Los de Playwright usan un Supabase simulado: son rápidos y no necesitan
  claves, pero no comprueban las reglas RLS.
- **Demo que se limpia sola.** Una tarea de `pg_cron` restaura las incidencias de ejemplo cada noche.

## Arrancar el proyecto

1. Crea un proyecto en [Supabase](https://supabase.com).
2. En su SQL Editor, ejecuta por orden `supabase/schema.sql`, `supabase/seed.sql` y `supabase/auth.sql`.
3. En Authentication, desactiva el registro público y crea los usuarios `agente@helpdesk.demo` y
   `supervisor@helpdesk.demo` con la misma contraseña, exclusiva para la demo.
4. Ejecuta `supabase/demo.sql` para asignarles nombre y rol, y después `supabase/gestion.sql`. Si más adelante
   repites `seed.sql` o `auth.sql`, ejecuta otra vez `gestion.sql`.
5. Opcional: ejecuta `supabase/reinicio.sql` para restaurar los datos de ejemplo cada noche. Borra todo lo que
   hayan creado los visitantes, así que no lo uses con datos reales.
6. Copia `.env.example` a `.env.local` y rellena la URL, la clave `publishable` y la contraseña de la demo.
   Esa contraseña es pública, porque acaba en el código del navegador.
7. Instala las dependencias y arranca la aplicación:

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
| `npm run test:e2e` | Tests de punta a punta con Playwright, usando Edge en Windows y Chrome en el resto |
| `npm run lint` | Revisa el código con oxlint |
| `npm run build` | Comprueba tipos y genera la versión de producción |

## Estructura

```
e2e/           Tests de Playwright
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
  reinicio.sql Restauración nocturna de la demo
```

## Siguientes pasos

Panel de métricas para el supervisor, tablero Kanban y actualizaciones en tiempo real. El detalle está en el
[plan](PLAN.md).
