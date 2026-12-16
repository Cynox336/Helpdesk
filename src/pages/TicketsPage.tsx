import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { getTickets } from '../api/tickets'
import { PriorityBadge, StatusBadge } from '../components/StatusBadge'
import { filterTickets, type TicketFilters } from '../lib/filterTickets'
import { priorityLabel, statusLabel } from '../lib/labels'
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketPriority,
  type TicketStatus,
} from '../types/ticket'

const dateFormat = new Intl.DateTimeFormat('es-ES', { dateStyle: 'short', timeStyle: 'short' })

export function TicketsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['tickets'],
    queryFn: getTickets,
  })

  const filters: TicketFilters = {
    search: searchParams.get('q') ?? '',
    status: (searchParams.get('estado') as TicketStatus | null) ?? '',
    priority: (searchParams.get('prioridad') as TicketPriority | null) ?? '',
  }

  const updateParam = (key: string, value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(key, value)
        else next.delete(key)
        return next
      },
      { replace: true },
    )
  }

  const tickets = data ? filterTickets(data, filters) : []

  return (
    <section>
      <h1 className="mb-4 text-2xl font-semibold">Incidencias</h1>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm">
          Buscar
          <input
            type="search"
            value={filters.search}
            onChange={(e) => updateParam('q', e.target.value)}
            placeholder="Título, cliente o nº"
            className="rounded-md border border-slate-300 bg-white px-3 py-2"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Estado
          <select
            value={filters.status}
            onChange={(e) => updateParam('estado', e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2"
          >
            <option value="">Todos</option>
            {TICKET_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusLabel(s)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Prioridad
          <select
            value={filters.priority}
            onChange={(e) => updateParam('prioridad', e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2"
          >
            <option value="">Todas</option>
            {TICKET_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {priorityLabel(p)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isPending && <p className="text-slate-500">Cargando incidencias…</p>}
      {isError && <p className="text-red-700">Error: {error.message}</p>}
      {data && tickets.length === 0 && (
        <p className="text-slate-500">No hay incidencias que coincidan con los filtros.</p>
      )}

      {tickets.length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-100 text-slate-600">
              <tr>
                <th className="px-4 py-2">Nº</th>
                <th className="px-4 py-2">Título</th>
                <th className="px-4 py-2">Cliente</th>
                <th className="px-4 py-2">Estado</th>
                <th className="px-4 py-2">Prioridad</th>
                <th className="px-4 py-2">Actualizada</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-2 text-slate-500">#{t.id}</td>
                  <td className="px-4 py-2">
                    <Link to={`/tickets/${t.id}`} className="font-medium text-indigo-700 hover:underline">
                      {t.title}
                    </Link>
                  </td>
                  <td className="px-4 py-2">{t.customer}</td>
                  <td className="px-4 py-2">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="px-4 py-2">
                    <PriorityBadge priority={t.priority} />
                  </td>
                  <td className="px-4 py-2 text-slate-500">{dateFormat.format(new Date(t.updatedAt))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
