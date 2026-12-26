import { NavLink, Outlet } from 'react-router'

export function Layout() {
  return (
    <div className="min-h-screen">
      <header className="border-b-2 border-amber-800 bg-stone-900">
        <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <span className="flex flex-col">
            <span className="font-display text-xl font-bold text-amber-300">HelpDesk</span>
            <span className="text-xs text-stone-400">Gremio de aventureros</span>
          </span>
          <NavLink
            to="/tickets"
            className={({ isActive }) =>
              isActive ? 'font-medium text-amber-300' : 'text-stone-300 hover:text-amber-100'
            }
          >
            Incidencias
          </NavLink>
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
