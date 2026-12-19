import { TICKET_PRIORITIES, TICKET_STATUSES, type Ticket } from '../types/ticket'

export const SORT_FIELDS = ['id', 'title', 'customer', 'status', 'priority', 'updatedAt'] as const
export type SortField = (typeof SORT_FIELDS)[number]
export type SortDirection = 'asc' | 'desc'

export interface TicketSort {
  field: SortField
  direction: SortDirection
}

export const DEFAULT_SORT: TicketSort = { field: 'updatedAt', direction: 'desc' }

export const defaultDirectionFor = (field: SortField): SortDirection =>
  field === 'updatedAt' || field === 'priority' ? 'desc' : 'asc'

const collator = new Intl.Collator('es', { sensitivity: 'base' })

function compareBy(field: SortField, a: Ticket, b: Ticket): number {
  switch (field) {
    case 'id':
      return a.id - b.id
    case 'title':
      return collator.compare(a.title, b.title)
    case 'customer':
      return collator.compare(a.customer, b.customer)
    case 'status':
      return TICKET_STATUSES.indexOf(a.status) - TICKET_STATUSES.indexOf(b.status)
    case 'priority':
      return TICKET_PRIORITIES.indexOf(a.priority) - TICKET_PRIORITIES.indexOf(b.priority)
    case 'updatedAt':
      return Date.parse(a.updatedAt) - Date.parse(b.updatedAt)
  }
}

export function sortTickets(tickets: Ticket[], sort: TicketSort): Ticket[] {
  const sign = sort.direction === 'asc' ? 1 : -1
  return [...tickets].sort((a, b) => compareBy(sort.field, a, b) * sign || a.id - b.id)
}
