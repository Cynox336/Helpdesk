import type { Role } from '../types/profile'
import type { TicketPriority, TicketStatus } from '../types/ticket'
import type { SortField } from './sortTickets'

export const statusStyles: Record<TicketStatus, { label: string; className: string }> = {
  abierta: { label: 'Abierta', className: 'bg-yellow-500' },
  en_progreso: { label: 'En progreso', className: 'bg-sky-500' },
  resuelta: { label: 'Resuelta', className: 'bg-green-500' },
  cerrada: { label: 'Cerrada', className: 'bg-stone-500' },
}

export const priorityStyles: Record<TicketPriority, { label: string; className: string }> = {
  baja: { label: 'Baja', className: 'border-emerald-600 bg-emerald-950 text-emerald-300' },
  media: { label: 'Media', className: 'border-blue-500 bg-blue-950 text-blue-300' },
  alta: { label: 'Alta', className: 'border-purple-500 bg-purple-950 text-purple-300' },
  urgente: { label: 'Urgente', className: 'border-orange-500 bg-orange-950 text-orange-300' },
}

export const roleLabels: Record<Role, string> = {
  agente: 'Agente',
  supervisor: 'Supervisor',
}

export const sortFieldLabels: Record<SortField, string> = {
  id: 'Nº',
  title: 'Título',
  customer: 'Aventurero',
  status: 'Estado',
  priority: 'Prioridad',
  updatedAt: 'Actualizada',
}

export const statusLabel = (status: TicketStatus) => statusStyles[status].label
export const priorityLabel = (priority: TicketPriority) => priorityStyles[priority].label
