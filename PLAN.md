# Plan de la versión 1

Marca cada tarea con `[x]` al terminarla. Haz un commit (o una pull request) por tarea.

## Fase 0: base del proyecto ✅
- [x] React + TypeScript + Vite
- [x] Tailwind, React Router, TanStack Query
- [x] Vitest + Testing Library
- [x] Lista de incidencias con búsqueda y filtros guardados en la URL
- [x] Página de detalle y página 404

## Fase 1: lista de incidencias completa ✅
- [x] Ordenar por columna (fecha, prioridad, estado), guardado en la URL
- [x] Paginación (10 por página), guardada en la URL
- [x] Botón "Limpiar filtros"
- [x] Más datos ficticios (unas 40 incidencias) para que se note la paginación
- [x] Vista en tarjetas en móvil en lugar de tabla

## Fase 2: Supabase ✅
- [x] Crear proyecto en Supabase y tablas `tickets`, `comments`, `profiles`
- [x] Guardar las claves en `.env.local` (nunca en Git) y añadir `.env.example`
- [x] Cambiar `src/api/tickets.ts` para leer de Supabase
- [x] Script SQL con los datos de ejemplo en `supabase/seed.sql`

## Fase 3: login y roles ✅
- [x] Página de login con Supabase Auth
- [x] Rutas protegidas: sin sesión, redirige a `/login`
- [x] Roles `agente` y `supervisor` en la tabla `profiles`
- [x] Botones "Entrar como agente demo" y "Entrar como supervisor demo"
- [x] Reglas RLS de lectura: solo con sesión, y cada rol ve los perfiles que le tocan

## Fase 4: crear y gestionar incidencias ✅
- [x] Reglas RLS de escritura: cada rol solo puede cambiar lo que le toca
- [x] Formulario de nueva incidencia (React Hook Form + Zod)
- [x] Cambiar estado y prioridad desde el detalle (`useMutation`)
- [x] Asignar incidencia a un agente (solo supervisor)
- [x] Comentarios en el detalle
- [x] Historial de cambios
- [x] Avisos de éxito o error tras cada acción

## Fase 5: calidad y publicación ✅
- [x] Revisar accesibilidad: teclado, foco visible, etiquetas, contraste
- [x] Tests de formularios y permisos por rol
- [x] 1 o 2 tests de punta a punta con Playwright (login → crear incidencia)
- [x] Reinicio nocturno de los datos de la demo
- [x] GitHub Actions: lint, tests y build en cada push
- [x] Desplegar en Vercel
- [x] README final con capturas, demo y decisiones técnicas

## Versión 2 (después)
- Panel del supervisor con métricas y gráficos
- Tablero Kanban con arrastrar y soltar
- Actualizaciones en tiempo real con Supabase Realtime
