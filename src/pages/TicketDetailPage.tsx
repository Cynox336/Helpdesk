import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { getTicket } from '../api/tickets'
import { useProfile } from '../auth/authContext'
import { CommentsPanel } from '../components/CommentsPanel'
import { HistoryPanel } from '../components/HistoryPanel'
import { ManageTicketPanel } from '../components/ManageTicketPanel'
import { PriorityBadge, StatusBadge } from '../components/StatusBadge'
import { canManageTicket } from '../lib/permissions'
import { panelClass } from '../lib/styles'
import { usePageTitle } from '../lib/usePageTitle'

export function TicketDetailPage() {
  const id = Number(useParams().id)
  usePageTitle(`Incidencia #${id}`)
  const profile = useProfile()
  const { data: ticket, isPending, isError, error } = useQuery({
    queryKey: ['tickets', id],
    queryFn: () => getTicket(id),
  })
  const canManage = ticket ? canManageTicket(profile, ticket) : false

  return (
    <section>
      <Link to="/tickets" className="text-sm text-amber-300 hover:underline">
        ← Volver a incidencias
      </Link>

      {isPending && <p className="mt-4 text-stone-400">Cargando…</p>}
      {isError && <p className="mt-4 text-red-400">Error: {error.message}</p>}
      {ticket === null && <p className="mt-4 text-stone-300">Esta incidencia no existe.</p>}

      {ticket && (
        <div className="mt-4 grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="flex min-w-0 flex-col gap-6">
            <article className="rounded-lg border-4 border-double border-amber-800 bg-amber-100 p-6 text-stone-900 shadow-lg shadow-black/50">
              <div className="flex items-start justify-between gap-4">
                <p className="text-sm text-stone-600">Incidencia #{ticket.id}</p>
                {canManage && (
                  <Link
                    to={`/tickets/${ticket.id}/editar`}
                    className="text-sm font-medium text-amber-900 underline"
                  >
                    Editar
                  </Link>
                )}
              </div>
              <h1 className="mb-3 font-display text-2xl font-bold break-words">{ticket.title}</h1>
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
              <p className="break-words whitespace-pre-wrap">{ticket.description}</p>
            </article>
            <CommentsPanel key={ticket.id} ticketId={ticket.id} />
          </div>
          <div className="flex min-w-0 flex-col gap-6">
            {canManage ? (
              <ManageTicketPanel key={ticket.id} ticket={ticket} />
            ) : (
              <p className={`${panelClass} text-sm text-stone-300`}>
                Solo puede gestionarla su agente asignado o un supervisor. Tú puedes comentar.
              </p>
            )}
            <HistoryPanel ticketId={ticket.id} />
          </div>
        </div>
      )}
    </section>
  )
}
