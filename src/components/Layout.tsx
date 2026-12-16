import { NavLink, Outlet } from 'react-router'

export function Layout() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-6xl items-center gap-6 px-4 py-3">
          <span className="text-lg font-semibold text-indigo-700">HelpDesk</span>
          <NavLink
            to="/tickets"
            className={({ isActive }) =>
              isActive ? 'font-medium text-indigo-700' : 'text-slate-600 hover:text-slate-900'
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
