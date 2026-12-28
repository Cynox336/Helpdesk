import { useMutation } from '@tanstack/react-query'
import { Suspense, useEffect, useRef } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { signOut } from '../api/auth'
import { useAuth } from '../auth/authContext'
import { roleLabels } from '../lib/labels'

export function Layout() {
  const auth = useAuth()
  const logout = useMutation({ mutationFn: signOut })
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const mainRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    mainRef.current?.focus()
  }, [pathname])

  const hasSession = auth.status === 'signedIn' || auth.status === 'error'

  return (
    <div className="min-h-screen">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:z-20 focus:rounded-md focus:bg-amber-300 focus:px-3 focus:py-2 focus:text-stone-950"
      >
        Saltar al contenido
      </a>
      <header className="border-b-2 border-amber-800 bg-stone-900">
        <nav aria-label="Principal" className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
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
      <main
        id="contenido"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto max-w-6xl px-4 py-6 focus:outline-none"
      >
        {logout.isError && (
          <p role="alert" className="mb-4 text-red-400">
            No se ha podido cerrar la sesión. Inténtalo de nuevo.
          </p>
        )}
        <Suspense fallback={<p className="text-stone-400">Cargando…</p>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
