export const TICKET_STATUSES = ['abierta', 'en_progreso', 'resuelta', 'cerrada'] as const
export type TicketStatus = (typeof TICKET_STATUSES)[number]

export const TICKET_PRIORITIES = ['baja', 'media', 'alta', 'urgente'] as const
export type TicketPriority = (typeof TICKET_PRIORITIES)[number]

export interface Ticket {
  id: number
  title: string
  description: string
  customer: string
  status: TicketStatus
  priority: TicketPriority
  assignee: string | null
  createdAt: string
  updatedAt: string
}
