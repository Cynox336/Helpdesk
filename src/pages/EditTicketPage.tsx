import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { getTicket } from '../api/tickets'
import { useProfile } from '../auth/authContext'
import { TicketForm } from '../components/TicketForm'
import { canManageTicket } from '../lib/permissions'
import { usePageTitle } from '../lib/usePageTitle'
import { useUpdateTicket } from '../lib/useUpdateTicket'

export function EditTicketPage() {
  const id = Number(useParams().id)
  usePageTitle(`Editar incidencia #${id}`)
  const navigate = useNavigate()
  const profile = useProfile()
  const update = useUpdateTicket(id)
  const { data: ticket, isPending, isError, error } = useQuery({
    queryKey: ['tickets', id],
    queryFn: () => getTicket(id),
  })
  const detailPath = `/tickets/${id}`

  return (
    <section className="mx-auto max-w-2xl">
      <h1 className="mb-4 font-display text-3xl font-bold text-amber-300">Editar incidencia</h1>

      {isPending && <p className="text-stone-400">Cargando…</p>}
      {isError && <p className="text-red-400">Error: {error.message}</p>}
      {ticket === null && <p className="text-stone-300">Esta incidencia no existe.</p>}

      {ticket && !canManageTicket(profile, ticket) && (
        <p className="text-stone-300">
          Solo puede editarla su agente asignado o un supervisor.{' '}
          <Link to={detailPath} className="text-amber-300 hover:underline">
            Volver a la incidencia
          </Link>
        </p>
      )}

      {ticket && canManageTicket(profile, ticket) && (
        <TicketForm
          initialValues={{
            title: ticket.title,
            customer: ticket.customer,
            priority: ticket.priority,
            description: ticket.description,
          }}
          submitLabel="Guardar cambios"
          cancelTo={detailPath}
          isSaving={update.isPending}
          onSubmit={(_values, changes) =>
            update.mutate(changes, { onSuccess: () => navigate(detailPath) })
          }
        />
      )}
    </section>
  )
}
