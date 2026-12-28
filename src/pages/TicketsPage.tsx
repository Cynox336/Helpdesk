import { useQuery } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { getTickets } from '../api/tickets'
import { Pagination } from '../components/Pagination'
import { PriorityBadge, StatusBadge } from '../components/StatusBadge'
import { formatDate } from '../lib/dates'
import { filterTickets } from '../lib/filterTickets'
import { priorityLabel, sortFieldLabels, statusLabel } from '../lib/labels'
import { paginate } from '../lib/paginate'
import {
  DEFAULT_SORT,
  SORT_FIELDS,
  defaultDirectionFor,
  sortTickets,
  type SortDirection,
  type SortField,
  type TicketSort,
} from '../lib/sortTickets'
import { primaryButtonClass } from '../lib/styles'
import { FILTER_PARAMS, PARAM, hasActiveFilters, parseTicketQuery } from '../lib/ticketQuery'
import { usePageTitle } from '../lib/usePageTitle'
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../types/ticket'

const PAGE_SIZE = 10

const fieldClass = 'rounded-md border border-amber-900 bg-stone-900 px-3 py-2 text-stone-100 placeholder:text-stone-400'

const cellClass =
  'flex justify-between gap-4 py-1 before:font-medium before:text-stone-400 before:content-[attr(data-label)] md:table-cell md:px-4 md:py-2 md:before:content-none'

const directionLabel: Record<SortDirection, string> = { asc: 'ascendente', desc: 'descendente' }

interface SortableHeaderProps {
  field: SortField
  sort: TicketSort
  onSort: (field: SortField) => void
}

function SortableHeader({ field, sort, onSort }: SortableHeaderProps) {
  const active = sort.field === field
  const ariaSort = active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined

  return (
    <th scope="col" aria-sort={ariaSort} className="px-4 py-2">
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1 font-medium hover:text-amber-100"
      >
        {sortFieldLabels[field]}
        <span aria-hidden="true" className="w-3 text-xs">
          {active ? (sort.direction === 'asc' ? '▲' : '▼') : ''}
        </span>
      </button>
    </th>
  )
}

export function TicketsPage() {
  usePageTitle('Incidencias')
  const [searchParams, setSearchParams] = useSearchParams()
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['tickets'],
    queryFn: getTickets,
  })

  const { filters, sort, page } = parseTicketQuery(searchParams)

  const updateParams = (changes: Record<string, string | null>) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value)
          else next.delete(key)
        }
        return next
      },
      { replace: true },
    )
  }

  const setFilter = (key: string, value: string) => updateParams({ [key]: value, [PARAM.page]: null })

  const setSort = (next: TicketSort) => {
    const isDefault = next.field === DEFAULT_SORT.field && next.direction === DEFAULT_SORT.direction
    updateParams({
      [PARAM.sort]: isDefault ? null : next.field,
      [PARAM.direction]: isDefault ? null : next.direction,
      [PARAM.page]: null,
    })
  }

  const toggleSort = (field: SortField) =>
    setSort(
      field === sort.field
        ? { field, direction: sort.direction === 'asc' ? 'desc' : 'asc' }
        : { field, direction: defaultDirectionFor(field) },
    )

  const clearFilters = () =>
    updateParams(Object.fromEntries([...FILTER_PARAMS, PARAM.page].map((key) => [key, null])))

  const setPage = (next: number) => updateParams({ [PARAM.page]: next > 1 ? String(next) : null })

  const result = data ? paginate(sortTickets(filterTickets(data, filters), sort), page, PAGE_SIZE) : null

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-amber-300">Tablón de incidencias</h1>
        <Link to="/tickets/nueva" className={primaryButtonClass}>
          Nueva incidencia
        </Link>
      </div>

      <div className="mb-4 grid items-end gap-3 sm:grid-cols-2 md:grid-cols-[2fr_1fr_1fr_auto]">
        <label className="flex flex-col gap-1 text-sm">
          Buscar
          <input
            type="search"
            value={filters.search}
            onChange={(e) => setFilter(PARAM.search, e.target.value)}
            placeholder="Título, aventurero o nº"
            className={fieldClass}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Estado
          <select
            value={filters.status}
            onChange={(e) => setFilter(PARAM.status, e.target.value)}
            className={fieldClass}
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
            onChange={(e) => setFilter(PARAM.priority, e.target.value)}
            className={fieldClass}
          >
            <option value="">Todas</option>
            {TICKET_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {priorityLabel(p)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm md:hidden">
          Ordenar por
          <select
            value={`${sort.field}:${sort.direction}`}
            onChange={(e) => {
              const [field, direction] = e.target.value.split(':') as [SortField, SortDirection]
              setSort({ field, direction })
            }}
            className={fieldClass}
          >
            {SORT_FIELDS.flatMap((field) =>
              (['asc', 'desc'] as const).map((direction) => (
                <option key={`${field}:${direction}`} value={`${field}:${direction}`}>
                  {sortFieldLabels[field]} ({directionLabel[direction]})
                </option>
              )),
            )}
          </select>
        </label>
        <button
          type="button"
          onClick={clearFilters}
          disabled={!hasActiveFilters(filters)}
          className="rounded-md border border-amber-700 bg-stone-900 px-3 py-2 text-sm text-amber-200 hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 md:col-span-1"
        >
          Limpiar filtros
        </button>
      </div>

      {isPending && <p className="text-stone-400">Cargando incidencias…</p>}
      {isError && <p className="text-red-400">Error: {error.message}</p>}

      {result && (
        <p aria-live="polite" className="mb-2 text-sm text-stone-300">
          {result.total === 0
            ? 'No hay incidencias que coincidan con los filtros.'
            : `Mostrando ${result.from}–${result.to} de ${result.total} incidencias`}
        </p>
      )}

      {result && result.total > 0 && (
        <>
          <div className="mb-4 overflow-x-auto rounded-lg border-2 border-amber-800 bg-stone-900 shadow-lg shadow-black/50">
            <table className="block w-full text-left text-sm md:table">
              <thead className="hidden bg-stone-800 font-display text-amber-300 md:table-header-group">
                <tr>
                  {SORT_FIELDS.map((field) => (
                    <SortableHeader key={field} field={field} sort={sort} onSort={toggleSort} />
                  ))}
                </tr>
              </thead>
              <tbody className="block md:table-row-group">
                {result.items.map((t) => (
                  <tr
                    key={t.id}
                    className="block border-t border-stone-700 p-4 first:border-t-0 hover:bg-stone-800 md:table-row md:p-0 md:first:border-t"
                  >
                    <td data-label="Nº" className={`${cellClass} text-stone-400`}>
                      #{t.id}
                    </td>
                    <td className="block py-1 text-base md:table-cell md:px-4 md:py-2 md:text-sm">
                      <Link to={`/tickets/${t.id}`} className="font-medium text-amber-200 hover:underline">
                        {t.title}
                      </Link>
                    </td>
                    <td data-label="Aventurero" className={cellClass}>
                      {t.customer}
                    </td>
                    <td data-label="Estado" className={cellClass}>
                      <StatusBadge status={t.status} />
                    </td>
                    <td data-label="Prioridad" className={cellClass}>
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td data-label="Actualizada" className={`${cellClass} text-stone-400`}>
                      {formatDate(t.updatedAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={result.page} totalPages={result.totalPages} onPageChange={setPage} />
        </>
      )}
    </section>
  )
}
