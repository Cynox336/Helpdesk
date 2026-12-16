import type { Ticket, TicketPriority, TicketStatus } from '../types/ticket'

export interface TicketFilters {
  search: string
  status: TicketStatus | ''
  priority: TicketPriority | ''
}

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')

export function filterTickets(tickets: Ticket[], filters: TicketFilters): Ticket[] {
  const query = normalize(filters.search.trim())

  return tickets.filter((ticket) => {
    if (filters.status && ticket.status !== filters.status) return false
    if (filters.priority && ticket.priority !== filters.priority) return false
    if (!query) return true
    return (
      normalize(ticket.title).includes(query) ||
      normalize(ticket.customer).includes(query) ||
      String(ticket.id) === query
    )
  })
}
