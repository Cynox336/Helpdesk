import { TICKET_PRIORITIES, TICKET_STATUSES, type TicketPriority, type TicketStatus } from '../types/ticket'
import type { TicketFilters } from './filterTickets'
import {
  DEFAULT_SORT,
  SORT_FIELDS,
  defaultDirectionFor,
  type SortField,
  type TicketSort,
} from './sortTickets'

export const PARAM = {
  search: 'q',
  status: 'estado',
  priority: 'prioridad',
  sort: 'orden',
  direction: 'dir',
  page: 'pagina',
} as const

export const FILTER_PARAMS = [PARAM.search, PARAM.status, PARAM.priority] as const

export interface TicketQuery {
  filters: TicketFilters
  sort: TicketSort
  page: number
}

const isOneOf = <T extends string>(list: readonly T[], value: string | null): value is T =>
  value !== null && (list as readonly string[]).includes(value)

export function parseTicketQuery(params: URLSearchParams): TicketQuery {
  const status = params.get(PARAM.status)
  const priority = params.get(PARAM.priority)
  const field = params.get(PARAM.sort)
  const direction = params.get(PARAM.direction)
  const page = Number(params.get(PARAM.page))

  const sortField: SortField = isOneOf(SORT_FIELDS, field) ? field : DEFAULT_SORT.field

  return {
    filters: {
      search: params.get(PARAM.search) ?? '',
      status: isOneOf<TicketStatus>(TICKET_STATUSES, status) ? status : '',
      priority: isOneOf<TicketPriority>(TICKET_PRIORITIES, priority) ? priority : '',
    },
    sort: {
      field: sortField,
      direction: direction === 'asc' || direction === 'desc' ? direction : defaultDirectionFor(sortField),
    },
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

export const hasActiveFilters = (filters: TicketFilters) =>
  Boolean(filters.search || filters.status || filters.priority)
