import { useMutation } from '@tanstack/react-query'
import { NavLink, Outlet } from 'react-router'
import { signOut } from '../api/auth'
import { useAuth } from '../auth/authContext'
import { roleLabels } from '../lib/labels'

export function Layout() {
  const auth = useAuth()
  const logout = useMutation({ mutationFn: signOut })
  const hasSession = auth.status === 'signedIn' || auth.status === 'error'

  return (
    <div className="min-h-screen">
      <header className="border-b-2 border-amber-800 bg-stone-900">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <span className="flex flex-col">
            <span className="font-display text-xl font-bold text-amber-300">HelpDesk</span>
            <span className="text-xs text-stone-400">Gremio de aventureros</span>
          </span>
          {hasSession && (
            <>
              <NavLink
                to="/tickets"
                className={({ isActive }) =>
                  isActive ? 'font-medium text-amber-300' : 'text-stone-300 hover:text-amber-100'
                }
              >
                Incidencias
              </NavLink>
              <div className="ml-auto flex items-center gap-4">
                {auth.status === 'signedIn' && (
                  <span className="flex flex-col text-right text-sm">
                    <span>{auth.profile.fullName}</span>
                    <span className="text-xs text-stone-400">{roleLabels[auth.profile.role]}</span>
                  </span>
                )}
                <button
                  type="button"
                  disabled={logout.isPending}
                  onClick={() => logout.mutate()}
                  className="rounded-md border border-amber-700 px-3 py-1.5 text-sm text-amber-200 hover:bg-stone-800 disabled:opacity-50"
                >
                  Salir
                </button>
              </div>
            </>
          )}
        </nav>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        {logout.isError && (
          <p role="alert" className="mb-4 text-red-400">
            No se ha podido cerrar la sesión. Inténtalo de nuevo.
          </p>
        )}
        <Outlet />
      </main>
    </div>
  )
}
