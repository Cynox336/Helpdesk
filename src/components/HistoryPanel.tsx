import { useQuery } from '@tanstack/react-query'
import { getEvents } from '../api/activity'
import { formatDate } from '../lib/dates'
import { describeEvent } from '../lib/describeEvent'
import { panelClass, panelTitleClass } from '../lib/styles'

export function HistoryPanel({ ticketId }: { ticketId: number }) {
  const { data: events, isPending, isError } = useQuery({
    queryKey: ['tickets', ticketId, 'events'],
    queryFn: () => getEvents(ticketId),
  })

  return (
    <section aria-labelledby="historial" className={panelClass}>
      <h2 id="historial" className={panelTitleClass}>
        Historial
      </h2>
      {isPending && <p className="text-sm text-stone-400">Cargando historial…</p>}
      {isError && <p className="text-sm text-red-400">No se ha podido cargar el historial.</p>}
      {events?.length === 0 && <p className="text-sm text-stone-400">Sin cambios registrados.</p>}
      {events && events.length > 0 && (
        <ol className="flex flex-col gap-3 text-sm">
          {events.map((event) => (
            <li key={event.id} className="break-words">
              <span className="font-medium text-amber-200">{event.actorName}</span> {describeEvent(event)}
              <time dateTime={event.createdAt} className="block text-xs text-stone-400">
                {formatDate(event.createdAt)}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
