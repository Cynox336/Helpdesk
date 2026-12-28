import { Link } from 'react-router'
import { usePageTitle } from '../lib/usePageTitle'

export function NotFoundPage() {
  usePageTitle('Página no encontrada')

  return (
    <section className="py-16 text-center">
      <h1 className="mb-2 font-display text-2xl font-bold text-amber-300">Te has perdido en la mazmorra</h1>
      <p className="mb-4 text-stone-300">Esta página no existe.</p>
      <Link to="/tickets" className="text-amber-200 hover:underline">
        Volver al tablón de incidencias
      </Link>
    </section>
  )
}
