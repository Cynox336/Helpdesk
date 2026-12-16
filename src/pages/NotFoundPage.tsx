import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="py-16 text-center">
      <h1 className="mb-2 text-2xl font-semibold">Página no encontrada</h1>
      <Link to="/tickets" className="text-indigo-700 hover:underline">
        Ir a incidencias
      </Link>
    </section>
  )
}
