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
      <Link to="/tickets" className="text-sm text-indigo-700 hover:underline">
        ← Volver a incidencias
      </Link>

      {isPending && <p className="mt-4 text-slate-500">Cargando…</p>}
      {isError && <p className="mt-4 text-red-700">{error.message}</p>}

      {ticket && (
        <article className="mt-4 rounded-lg border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Incidencia #{ticket.id}</p>
          <h1 className="mb-3 text-2xl font-semibold">{ticket.title}</h1>
          <div className="mb-4 flex gap-2">
            <StatusBadge status={ticket.status} />
            <PriorityBadge priority={ticket.priority} />
          </div>
          <dl className="mb-4 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Cliente</dt>
              <dd>{ticket.customer}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Asignada a</dt>
              <dd>{ticket.assignee ?? 'Sin asignar'}</dd>
            </div>
          </dl>
          <p>{ticket.description}</p>
        </article>
      )}
    </section>
  )
}
