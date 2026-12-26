import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { getTicket } from '../api/tickets'
import { PriorityBadge, StatusBadge } from '../components/StatusBadge'

export function TicketDetailPage() {
  const id = Number(useParams().id)
  const { data: ticket, isPending, isError, error } = useQuery({
    queryKey: ['tickets', id],
    queryFn: () => getTicket(id),
  })

  return (
    <section>
      <Link to="/tickets" className="text-sm text-amber-300 hover:underline">
        ← Volver a incidencias
      </Link>

      {isPending && <p className="mt-4 text-stone-400">Cargando…</p>}
      {isError && <p className="mt-4 text-red-400">Error: {error.message}</p>}
      {ticket === null && <p className="mt-4 text-stone-300">Esta incidencia no existe.</p>}

      {ticket && (
        <article className="mt-4 rounded-lg border-4 border-double border-amber-800 bg-amber-100 p-6 text-stone-900 shadow-lg shadow-black/50">
          <p className="text-sm text-stone-600">Incidencia #{ticket.id}</p>
          <h1 className="mb-3 font-display text-2xl font-bold">{ticket.title}</h1>
          <div className="mb-4 flex flex-wrap items-center gap-4">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
          <dl className="mb-4 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-stone-600">Aventurero</dt>
              <dd>{ticket.customer}</dd>
            </div>
            <div>
              <dt className="text-stone-600">Asignada a</dt>
              <dd>{ticket.assignee ?? 'Sin asignar'}</dd>
            </div>
          </dl>
          <p>{ticket.description}</p>
        </article>
      )}
    </section>
  )
}
