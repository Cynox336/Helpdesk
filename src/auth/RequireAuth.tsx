import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './authContext'

export function RequireAuth() {
  const auth = useAuth()
  const location = useLocation()

  if (auth.status === 'loading') {
    return <p className="text-stone-400">Abriendo las puertas del gremio…</p>
  }
  if (auth.status === 'signedOut') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (auth.status === 'error') {
    return (
      <p role="alert" className="text-red-400">
        No se ha podido cargar tu perfil. Recarga la página o sal y vuelve a entrar.
      </p>
    )
  }
  return <Outlet />
}
